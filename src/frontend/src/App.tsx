import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import { Loader2 } from 'lucide-react';
import Layout from './components/shared/Layout';
import RoleSelection from './components/auth/RoleSelection';
import ProfileSetup from './components/auth/ProfileSetup';
import RetailerHome from './components/retailer/RetailerHome';
import ProductCatalog from './components/retailer/ProductCatalog';
import Checkout from './components/retailer/Checkout';
import MyOrders from './components/retailer/MyOrders';
import DeliveryPartnerRegistration from './components/delivery/DeliveryPartnerRegistration';
import AvailableOrders from './components/delivery/AvailableOrders';
import DeliveryRouting from './components/delivery/DeliveryRouting';
import DeliveryEarnings from './components/delivery/DeliveryEarnings';
import AdminDashboard from './components/admin/AdminDashboard';
import InventoryManagement from './components/admin/InventoryManagement';
import PaymentLedger from './components/admin/PaymentLedger';
import AdminGuard from './components/auth/AdminGuard';
import { useEffect } from 'react';

function RootComponent() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const navigate = useNavigate();

  const isAuthenticated = !!identity;
  const showRoleSelection = isAuthenticated && !profileLoading && isFetched && userProfile === null;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile !== null && userProfile !== undefined && !userProfile.name;

  useEffect(() => {
    if (isAuthenticated && userProfile && userProfile.name) {
      // Redirect to appropriate home based on user type
      if (userProfile.userType === 'retailer') {
        navigate({ to: '/retailer' });
      } else if (userProfile.userType === 'deliveryPartner') {
        navigate({ to: '/delivery' });
      } else if (userProfile.userType === 'admin') {
        navigate({ to: '/admin' });
      }
    }
  }, [isAuthenticated, userProfile, navigate]);

  if (isInitializing || (isAuthenticated && profileLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (showRoleSelection) {
    return <RoleSelection />;
  }

  if (showProfileSetup) {
    return <ProfileSetup />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

const rootRoute = createRootRoute({
  component: RootComponent,
});

function IndexComponent() {
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();

  if (!identity) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-4">
        <img src="/assets/generated/varrin-logo.dim_512x512.png" alt="VARRIN" className="h-24 mb-8" />
        <h1 className="text-4xl font-bold text-foreground mb-4">Welcome to VARRIN</h1>
        <p className="text-xl text-muted-foreground mb-8 text-center max-w-2xl">
          Professional packaged drinking water distribution platform
        </p>
      </div>
    );
  }

  if (userProfile) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return null;
}

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: IndexComponent,
});

const retailerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/retailer',
  component: RetailerHome,
});

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/retailer/products',
  component: ProductCatalog,
});

const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/retailer/checkout',
  component: Checkout,
});

const myOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/retailer/orders',
  component: MyOrders,
});

const deliveryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/delivery',
  component: AvailableOrders,
});

const deliveryRegistrationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/delivery/register',
  component: DeliveryPartnerRegistration,
});

const deliveryRoutingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/delivery/routing/$orderId',
  component: DeliveryRouting,
});

const deliveryEarningsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/delivery/earnings',
  component: DeliveryEarnings,
});

function AdminDashboardWrapper() {
  return (
    <AdminGuard>
      <AdminDashboard />
    </AdminGuard>
  );
}

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: AdminDashboardWrapper,
});

function AdminInventoryWrapper() {
  return (
    <AdminGuard>
      <InventoryManagement />
    </AdminGuard>
  );
}

const adminInventoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/inventory',
  component: AdminInventoryWrapper,
});

function AdminPaymentsWrapper() {
  return (
    <AdminGuard>
      <PaymentLedger />
    </AdminGuard>
  );
}

const adminPaymentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/payments',
  component: AdminPaymentsWrapper,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  retailerRoute,
  productsRoute,
  checkoutRoute,
  myOrdersRoute,
  deliveryRoute,
  deliveryRegistrationRoute,
  deliveryRoutingRoute,
  deliveryEarningsRoute,
  adminRoute,
  adminInventoryRoute,
  adminPaymentsRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
