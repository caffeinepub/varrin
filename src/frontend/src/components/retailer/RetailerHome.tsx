import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { ShoppingCart, Package, CreditCard, Tag, FileText } from 'lucide-react';

export default function RetailerHome() {
  const navigate = useNavigate();

  const menuItems = [
    {
      icon: ShoppingCart,
      title: 'Order Water',
      description: 'Browse and order water products',
      path: '/retailer/products',
      color: 'bg-varrin-blue',
    },
    {
      icon: Package,
      title: 'My Orders',
      description: 'Track your order status',
      path: '/retailer/orders',
      color: 'bg-varrin-yellow',
    },
    {
      icon: CreditCard,
      title: 'Payments',
      description: 'View payment history',
      path: '/retailer/payments',
      color: 'bg-varrin-blue',
    },
    {
      icon: Tag,
      title: 'Offers',
      description: 'View available offers',
      path: '/retailer/offers',
      color: 'bg-varrin-yellow',
    },
    {
      icon: FileText,
      title: 'No Return Policy',
      description: 'Read our return policy',
      path: '/retailer/policy',
      color: 'bg-varrin-blue',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Retailer Dashboard</h1>
        <p className="text-muted-foreground">Manage your water orders and business</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.path}
              className="cursor-pointer transition-all hover:shadow-lg hover:scale-105"
              onClick={() => navigate({ to: item.path })}
            >
              <CardHeader>
                <div className={`h-12 w-12 rounded-lg ${item.color} flex items-center justify-center mb-4`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
