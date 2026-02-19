import { CheckCircle2, Package, Truck, XCircle } from 'lucide-react';
import type { OrderStatus } from '../../backend';

interface OrderStatusBarProps {
  status: OrderStatus;
}

export default function OrderStatusBar({ status }: OrderStatusBarProps) {
  const steps = [
    { key: 'processing', label: 'Processing', icon: Package, color: 'text-varrin-yellow' },
    { key: 'outForDelivery', label: 'Out for Delivery', icon: Truck, color: 'text-varrin-blue' },
    { key: 'delivered', label: 'Delivered', icon: CheckCircle2, color: 'text-green-600' },
  ];

  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-2 p-4 bg-destructive/10 rounded-lg">
        <XCircle className="h-5 w-5 text-destructive" />
        <span className="font-medium text-destructive">Order Cancelled</span>
      </div>
    );
  }

  const currentStepIndex = steps.findIndex((step) => step.key === status);

  return (
    <div className="relative">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index <= currentStepIndex;
          const isCurrent = index === currentStepIndex;

          return (
            <div key={step.key} className="flex flex-col items-center flex-1">
              <div
                className={`h-10 w-10 rounded-full flex items-center justify-center ${
                  isCompleted
                    ? isCurrent
                      ? 'bg-varrin-blue text-white'
                      : 'bg-green-600 text-white'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span
                className={`text-xs mt-2 text-center ${
                  isCompleted ? 'font-medium text-foreground' : 'text-muted-foreground'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted -z-10">
        <div
          className="h-full bg-varrin-blue transition-all duration-500"
          style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
        />
      </div>
    </div>
  );
}
