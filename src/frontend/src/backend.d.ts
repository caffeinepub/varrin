import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Inventory {
    bottleStock: bigint;
    dailyProduction: bigint;
    canStock: bigint;
}
export interface Order {
    id: bigint;
    status: OrderStatus;
    createdAt: Time;
    updatedAt: Time;
    totalAmount: number;
    assignedDeliveryPartner?: Principal;
    products: Array<[bigint, bigint]>;
    retailerId: Principal;
}
export interface DeliveryPartner {
    id: Principal;
    vehicleType: VehicleType;
    bankDetails: string;
    vehicleNumber: string;
    name: string;
    isActive: boolean;
    license: string;
}
export interface Product {
    id: bigint;
    name: string;
    productType: ProductType;
    price: number;
}
export interface UserProfile {
    userType: UserType;
    name: string;
}
export enum OrderStatus {
    cancelled = "cancelled",
    outForDelivery = "outForDelivery",
    delivered = "delivered",
    processing = "processing"
}
export enum ProductType {
    bottle250ml = "bottle250ml",
    bottle1L = "bottle1L",
    can20L = "can20L",
    bottle500ml = "bottle500ml"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum UserType {
    admin = "admin",
    deliveryPartner = "deliveryPartner",
    retailer = "retailer"
}
export enum VehicleType {
    tempo = "tempo",
    auto = "auto",
    bike = "bike",
    scooty = "scooty",
    pickup = "pickup"
}
export interface backendInterface {
    acceptOrder(orderId: bigint): Promise<void>;
    addDailyProduction(bottles: bigint, cans: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createOrder(items: Array<[bigint, bigint]>): Promise<bigint>;
    getAdminDashboard(): Promise<{
        cancelledOrders: Array<Order>;
        bottleStock: bigint;
        topProducts: Array<Product>;
        totalRevenue: number;
        deliveredOrders: Array<Order>;
        canStock: bigint;
        todayOrders: Array<Order>;
    }>;
    getAllDeliveryPartners(): Promise<Array<DeliveryPartner>>;
    getAvailableOrders(): Promise<Array<Order>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDeliveryPartnerOrders(): Promise<Array<Order>>;
    getInventory(): Promise<Inventory>;
    getOrdersByStatus(status: OrderStatus): Promise<Array<Order>>;
    getProducts(): Promise<Array<Product>>;
    getRetailerOrders(): Promise<Array<Order>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializeProductCatalog(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    registerDeliveryPartner(name: string, vehicleType: VehicleType, vehicleNumber: string, license: string, bankDetails: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateOrderStatus(orderId: bigint, status: OrderStatus): Promise<void>;
}
