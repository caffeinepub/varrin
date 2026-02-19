import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Text "mo:core/Text";
import List "mo:core/List";
import Float "mo:core/Float";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Initialize storage for file uploads
  include MixinStorage();

  // Initialize authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Custom user profile for role differentiation
  public type UserProfile = {
    name : Text;
    userType : UserType;
  };

  public type UserType = {
    #retailer;
    #deliveryPartner;
    #admin;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Helper functions for role checking
  func isRetailer(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) { profile.userType == #retailer };
      case (null) { false };
    };
  };

  func isDeliveryPartner(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) { profile.userType == #deliveryPartner };
      case (null) { false };
    };
  };

  func isAdminUser(caller : Principal) : Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  // Product catalog data
  type Product = {
    id : Nat;
    name : Text;
    price : Float;
    productType : ProductType;
  };

  type ProductType = {
    #bottle1L;
    #bottle500ml;
    #bottle250ml;
    #can20L;
  };

  let products = Map.empty<Nat, Product>();
  var productIdCounter = 0;

  // Order management
  type OrderStatus = {
    #processing;
    #outForDelivery;
    #delivered;
    #cancelled;
  };

  type Order = {
    id : Nat;
    retailerId : Principal;
    products : [(Nat, Nat)]; // (productId, quantity)
    totalAmount : Float;
    status : OrderStatus;
    createdAt : Time.Time;
    updatedAt : Time.Time;
    assignedDeliveryPartner : ?Principal;
  };

  let orders = Map.empty<Nat, Order>();
  var orderIdCounter = 0;

  // Delivery partner management
  type VehicleType = {
    #bike;
    #scooty;
    #auto;
    #tempo;
    #pickup;
  };

  type DeliveryPartner = {
    id : Principal;
    name : Text;
    vehicleType : VehicleType;
    vehicleNumber : Text;
    license : Text;
    bankDetails : Text;
    isActive : Bool;
  };

  let deliveryPartners = Map.empty<Principal, DeliveryPartner>();

  // Inventory and production
  type Inventory = {
    dailyProduction : Nat;
    bottleStock : Nat;
    canStock : Nat;
  };

  var inventory : Inventory = {
    dailyProduction = 0;
    bottleStock = 0;
    canStock = 0;
  };

  // Initialize product catalog
  public shared ({ caller }) func initializeProductCatalog() : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can initialize product catalog");
    };
    addProduct("1L Bottle", 20.0, #bottle1L);
    addProduct("500ml Bottle", 15.0, #bottle500ml);
    addProduct("250ml Bottle", 10.0, #bottle250ml);
    addProduct("20L Can", 50.0, #can20L);
  };

  func addProduct(name : Text, price : Float, productType : ProductType) {
    let id = productIdCounter;
    let product : Product = {
      id;
      name;
      price;
      productType;
    };
    products.add(id, product);
    productIdCounter += 1;
  };

  // Get available products - retailers and admins only
  public query ({ caller }) func getProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view products");
    };
    if (not (isRetailer(caller) or isAdminUser(caller))) {
      Runtime.trap("Unauthorized: Only retailers and admins can view products");
    };
    products.values().toArray();
  };

  // Create order - retailers only
  public shared ({ caller }) func createOrder(items : [(Nat, Nat)]) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create orders");
    };
    if (not isRetailer(caller)) {
      Runtime.trap("Unauthorized: Only retailers can create orders");
    };
    let totalAmount = calculateTotalAmount(items);
    let order : Order = {
      id = orderIdCounter;
      retailerId = caller;
      products = items;
      totalAmount;
      status = #processing;
      createdAt = Time.now();
      updatedAt = Time.now();
      assignedDeliveryPartner = null;
    };
    orders.add(orderIdCounter, order);
    orderIdCounter += 1;
    orderIdCounter - 1;
  };

  func calculateTotalAmount(items : [(Nat, Nat)]) : Float {
    var total : Float = 0;
    for ((productId, quantity) in items.values()) {
      switch (products.get(productId)) {
        case (null) { Runtime.trap("Product not found") };
        case (?product) {
          total += product.price * quantity.toFloat();
        };
      };
    };
    total;
  };

  // Get retailer orders - retailers can only see their own, admins can see all
  public query ({ caller }) func getRetailerOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view orders");
    };
    if (not (isRetailer(caller) or isAdminUser(caller))) {
      Runtime.trap("Unauthorized: Only retailers and admins can view retailer orders");
    };
    let ordersList = List.empty<Order>();
    for ((_, order) in orders.entries()) {
      if (order.retailerId == caller or isAdminUser(caller)) {
        ordersList.add(order);
      };
    };
    ordersList.reverse().toArray();
  };

  // Delivery partner registration - must be authenticated and set profile as delivery partner
  public shared ({ caller }) func registerDeliveryPartner(
    name : Text,
    vehicleType : VehicleType,
    vehicleNumber : Text,
    license : Text,
    bankDetails : Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register as delivery partners");
    };
    if (not isDeliveryPartner(caller)) {
      Runtime.trap("Unauthorized: User profile must be set as delivery partner");
    };
    let partner : DeliveryPartner = {
      id = caller;
      name;
      vehicleType;
      vehicleNumber;
      license;
      bankDetails;
      isActive = true;
    };
    deliveryPartners.add(caller, partner);
  };

  // Get available orders for delivery partners - delivery partners only
  public query ({ caller }) func getAvailableOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view available orders");
    };
    if (not isDeliveryPartner(caller)) {
      Runtime.trap("Unauthorized: Only delivery partners can view available orders");
    };
    let ordersList = List.empty<Order>();
    for ((_, order) in orders.entries()) {
      if (order.status == #processing) {
        ordersList.add(order);
      };
    };
    ordersList.reverse().toArray();
  };

  // Accept order for delivery - delivery partners only
  public shared ({ caller }) func acceptOrder(orderId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can accept orders");
    };
    if (not isDeliveryPartner(caller)) {
      Runtime.trap("Unauthorized: Only delivery partners can accept orders");
    };
    switch (deliveryPartners.get(caller)) {
      case (null) { Runtime.trap("Delivery partner not registered") };
      case (?partner) {
        if (not partner.isActive) {
          Runtime.trap("Delivery partner account is not active");
        };
      };
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        if (order.status != #processing) {
          Runtime.trap("Order not available for delivery");
        };
        let updatedOrder : Order = {
          id = order.id;
          retailerId = order.retailerId;
          products = order.products;
          totalAmount = order.totalAmount;
          status = #outForDelivery;
          createdAt = order.createdAt;
          updatedAt = Time.now();
          assignedDeliveryPartner = ?caller;
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  // Update order status - delivery partners can update their assigned orders, admins can update any
  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update order status");
    };
    if (not (isDeliveryPartner(caller) or isAdminUser(caller))) {
      Runtime.trap("Unauthorized: Only delivery partners and admins can update order status");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        // Delivery partners can only update orders assigned to them
        if (isDeliveryPartner(caller) and not isAdminUser(caller)) {
          switch (order.assignedDeliveryPartner) {
            case (?partner) {
              if (partner != caller) {
                Runtime.trap("Unauthorized: Can only update orders assigned to you");
              };
            };
            case (null) {
              Runtime.trap("Unauthorized: Order not assigned to any delivery partner");
            };
          };
        };
        let updatedOrder : Order = {
          id = order.id;
          retailerId = order.retailerId;
          products = order.products;
          totalAmount = order.totalAmount;
          status;
          createdAt = order.createdAt;
          updatedAt = Time.now();
          assignedDeliveryPartner = order.assignedDeliveryPartner;
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  // Get orders assigned to delivery partner - delivery partners only
  public query ({ caller }) func getDeliveryPartnerOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view delivery partner orders");
    };
    if (not isDeliveryPartner(caller)) {
      Runtime.trap("Unauthorized: Only delivery partners can view their orders");
    };
    let ordersList = List.empty<Order>();
    for ((_, order) in orders.entries()) {
      switch (order.assignedDeliveryPartner) {
        case (?partner) {
          if (partner == caller) {
            ordersList.add(order);
          };
        };
        case (null) {};
      };
    };
    ordersList.reverse().toArray();
  };

  // Add daily production by admin
  public shared ({ caller }) func addDailyProduction(bottles : Nat, cans : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add production");
    };
    inventory := {
      dailyProduction = bottles + cans;
      bottleStock = inventory.bottleStock + bottles;
      canStock = inventory.canStock + cans;
    };
  };

  // Get inventory by admin
  public query ({ caller }) func getInventory() : async Inventory {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view inventory");
    };
    inventory;
  };

  // Get all delivery partners by admin
  public query ({ caller }) func getAllDeliveryPartners() : async [DeliveryPartner] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view partners");
    };
    deliveryPartners.values().toArray();
  };

  // Get orders by status (admin only)
  public query ({ caller }) func getOrdersByStatus(status : OrderStatus) : async [Order] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can get orders by status");
    };
    let ordersList = List.empty<Order>();
    for ((_, order) in orders.entries()) {
      if (order.status == status) {
        ordersList.add(order);
      };
    };
    ordersList.reverse().toArray();
  };

  // Get admin dashboard (admin only)
  public query ({ caller }) func getAdminDashboard() : async {
    todayOrders : [Order];
    deliveredOrders : [Order];
    cancelledOrders : [Order];
    totalRevenue : Float;
    bottleStock : Nat;
    canStock : Nat;
    topProducts : [Product];
  } {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can access dashboard");
    };

    let ordersArray = orders.values().toArray();

    let today = Time.now();

    let todayOrders = ordersArray.filter(
      func(order) {
        let orderTime = order.createdAt;
        let dayInNanos = 24 * 60 * 60 * 1_000_000_000;
        (today - orderTime) <= dayInNanos and (today - orderTime) >= 0;
      },
    );

    let deliveredOrders = todayOrders.filter(
      func(order) { order.status == #delivered },
    );

    let cancelledOrders = todayOrders.filter(
      func(order) { order.status == #cancelled },
    );

    let totalRevenue = deliveredOrders.foldLeft(
      0.0,
      func(acc, order) { acc + order.totalAmount },
    );

    let productCounts = Map.empty<Nat, Nat>();

    for (order in deliveredOrders.values()) {
      for ((productId, quantity) in order.products.values()) {
        switch (productCounts.get(productId)) {
          case (?count) {
            productCounts.add(productId, count + quantity);
          };
          case (null) {
            productCounts.add(productId, quantity);
          };
        };
      };
    };

    let productCountList = List.empty<(Nat, Nat)>();
    for ((productId, quantity) in productCounts.entries()) {
      productCountList.add((productId, quantity));
    };

    func compareByQuantity(a : (Nat, Nat), b : (Nat, Nat)) : Order.Order {
      Nat.compare(b.1, a.1);
    };

    let sortedProductCounts = productCountList.reverse().toArray().sort(compareByQuantity);

    let topProductIds = sortedProductCounts.sliceToArray(0, Nat.min(5, sortedProductCounts.size()));

    let topProductsList = List.empty<Product>();
    for (entry in topProductIds.values()) {
      let (productId, _) = entry;
      switch (products.get(productId)) {
        case (?product) {
          topProductsList.add(product);
        };
        case (null) {};
      };
    };

    {
      todayOrders = todayOrders;
      deliveredOrders = deliveredOrders;
      cancelledOrders = cancelledOrders;
      totalRevenue = totalRevenue;
      bottleStock = inventory.bottleStock;
      canStock = inventory.canStock;
      topProducts = topProductsList.reverse().toArray();
    };
  };
};
