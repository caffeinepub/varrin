import { useState } from 'react';
import { useSaveCallerUserProfile } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Store, Truck, Shield } from 'lucide-react';
import { toast } from 'sonner';
import type { UserType } from '../../backend';

export default function RoleSelection() {
  const [selectedRole, setSelectedRole] = useState<UserType | null>(null);
  const saveProfile = useSaveCallerUserProfile();

  const handleRoleSelect = async (userType: UserType) => {
    try {
      await saveProfile.mutateAsync({
        name: '',
        userType,
      });
      toast.success('Role selected successfully');
    } catch (error) {
      toast.error('Failed to select role');
      console.error(error);
    }
  };

  const roles = [
    {
      type: 'retailer' as UserType,
      icon: Store,
      title: 'Retailer',
      description: 'Order water products for your business',
      color: 'text-varrin-blue',
    },
    {
      type: 'deliveryPartner' as UserType,
      icon: Truck,
      title: 'Delivery Partner',
      description: 'Deliver orders and earn money',
      color: 'text-varrin-yellow',
    },
    {
      type: 'admin' as UserType,
      icon: Shield,
      title: 'Admin',
      description: 'Manage the entire platform',
      color: 'text-varrin-blue',
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-varrin-blue/5 to-varrin-yellow/5 px-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <img src="/assets/generated/varrin-logo.dim_512x512.png" alt="VARRIN" className="h-20 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-foreground mb-2">Welcome to VARRIN</h1>
          <p className="text-muted-foreground">Select your role to continue</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Card
                key={role.type}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  selectedRole === role.type ? 'ring-2 ring-varrin-blue' : ''
                }`}
                onClick={() => setSelectedRole(role.type)}
              >
                <CardHeader>
                  <div className={`h-12 w-12 rounded-full bg-background flex items-center justify-center mb-4 ${role.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle>{role.title}</CardTitle>
                  <CardDescription>{role.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRoleSelect(role.type);
                    }}
                    disabled={saveProfile.isPending}
                    className="w-full bg-varrin-blue hover:bg-varrin-blue/90"
                  >
                    {saveProfile.isPending && selectedRole === role.type ? 'Selecting...' : 'Select'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
