import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';

const DebugLogin: React.FC = () => {
  const { toast } = useToast();
  const [_, navigate] = useLocation();

  const loginAsAdmin = async () => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: 'admin',
          password: 'admin123'
        }),
        credentials: 'include'
      });

      if (res.ok) {
        toast({
          title: 'Success',
          description: 'Logged in as admin, redirecting to dashboard'
        });
        setTimeout(() => {
          navigate('/admin/dashboard');
        }, 1000);
      } else {
        const error = await res.text();
        toast({
          title: 'Login failed',
          description: error,
          variant: 'destructive'
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="container mx-auto py-20 text-center">
      <h1 className="text-3xl font-bold mb-8">Debug Login</h1>
      <Button
        size="lg"
        className="px-8 py-6 text-lg"
        onClick={loginAsAdmin}
      >
        Login as Admin (username: admin, password: admin123)
      </Button>
    </div>
  );
};

export default DebugLogin;