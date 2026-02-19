import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useRegisterDeliveryPartner } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { toast } from 'sonner';
import type { VehicleType } from '../../backend';

export default function DeliveryPartnerRegistration() {
  const navigate = useNavigate();
  const registerPartner = useRegisterDeliveryPartner();
  const [formData, setFormData] = useState({
    name: '',
    vehicleType: '' as VehicleType,
    vehicleNumber: '',
    license: '',
    bankDetails: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.vehicleType) {
      toast.error('Please select a vehicle type');
      return;
    }

    try {
      await registerPartner.mutateAsync(formData);
      toast.success('Registration successful!');
      navigate({ to: '/delivery' });
    } catch (error) {
      toast.error('Registration failed');
      console.error(error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <img src="/assets/generated/delivery-bike.dim_600x400.png" alt="Delivery" className="h-32 mx-auto mb-4" />
            <CardTitle className="text-center">Delivery Partner Registration</CardTitle>
            <CardDescription className="text-center">
              Join VARRIN as a delivery partner and start earning
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicleType">Vehicle Type</Label>
                <Select
                  value={formData.vehicleType}
                  onValueChange={(value) => setFormData({ ...formData, vehicleType: value as VehicleType })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select vehicle type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bike">Bike (3-5 crates)</SelectItem>
                    <SelectItem value="scooty">Scooty (4-6 crates)</SelectItem>
                    <SelectItem value="auto">Auto (10-15 crates)</SelectItem>
                    <SelectItem value="tempo">Tempo (30-80 crates)</SelectItem>
                    <SelectItem value="pickup">Pickup (30-80 crates)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicleNumber">Vehicle Number</Label>
                <Input
                  id="vehicleNumber"
                  placeholder="e.g., MH01AB1234"
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="license">License Number</Label>
                <Input
                  id="license"
                  placeholder="Enter your license number"
                  value={formData.license}
                  onChange={(e) => setFormData({ ...formData, license: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bankDetails">Bank/UPI Details</Label>
                <Input
                  id="bankDetails"
                  placeholder="UPI ID or Bank Account"
                  value={formData.bankDetails}
                  onChange={(e) => setFormData({ ...formData, bankDetails: e.target.value })}
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={registerPartner.isPending}
                className="w-full bg-varrin-blue hover:bg-varrin-blue/90"
              >
                {registerPartner.isPending ? 'Registering...' : 'Complete Registration'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
