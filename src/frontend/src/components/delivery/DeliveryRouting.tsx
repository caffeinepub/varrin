import { useParams, useNavigate } from '@tanstack/react-router';
import { useUpdateOrderStatus } from '../../hooks/useQueries';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { MapPin, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { OrderStatus } from '../../backend';

export default function DeliveryRouting() {
  const { orderId } = useParams({ from: '/delivery/routing/$orderId' });
  const navigate = useNavigate();
  const updateStatus = useUpdateOrderStatus();

  const handleComplete = async () => {
    try {
      await updateStatus.mutateAsync({
        orderId: BigInt(orderId),
        status: OrderStatus.delivered,
      });
      toast.success('Delivery completed successfully!');
      navigate({ to: '/delivery/earnings' });
    } catch (error) {
      toast.error('Failed to complete delivery');
      console.error(error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Delivery in Progress</CardTitle>
          <CardDescription>Order #{orderId}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="aspect-video bg-gradient-to-br from-varrin-blue/10 to-varrin-yellow/10 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <MapPin className="h-16 w-16 text-varrin-blue mx-auto mb-4" />
              <p className="text-muted-foreground">GPS Route Map</p>
              <p className="text-sm text-muted-foreground mt-2">Navigate to delivery location</p>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <h3 className="font-semibold mb-2">Delivery Instructions</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Follow the GPS route to reach the destination</li>
              <li>• Verify the order details with the customer</li>
              <li>• Collect payment if Cash on Delivery</li>
              <li>• Take a photo confirmation after delivery</li>
            </ul>
          </div>

          <Button
            onClick={handleComplete}
            disabled={updateStatus.isPending}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            {updateStatus.isPending ? 'Completing...' : 'Complete Delivery'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
