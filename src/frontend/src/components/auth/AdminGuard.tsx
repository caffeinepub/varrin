import { useIsCallerAdmin } from '../../hooks/useQueries';
import { Loader2, ShieldAlert } from 'lucide-react';
import { Button } from '../ui/button';
import { useNavigate } from '@tanstack/react-router';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { data: isAdmin, isLoading } = useIsCallerAdmin();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <ShieldAlert className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            You don't have permission to access this area. Admin access is required.
          </p>
          <Button onClick={() => navigate({ to: '/' })} className="bg-varrin-blue hover:bg-varrin-blue/90">
            Go to Home
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
