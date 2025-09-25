import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useSiteConfig } from "@/hooks/use-site-config";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Loader2, 
  Eye, 
  EyeOff, 
  Shield, 
  AlertTriangle,
  Lock,
  UserCheck
} from "lucide-react";

const adminLoginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  adminCode: z.string().min(6, "Admin access code must be at least 6 characters").optional(),
});

type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;

const AdminAuthPage: React.FC = () => {
  const [location, navigate] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockTimeRemaining, setBlockTimeRemaining] = useState(0);
  const { toast } = useToast();
  const { user, loginMutation, isLoading } = useAuth();
  const { config: siteConfig } = useSiteConfig();

  // Check if user is already logged in and is admin
  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        // Non-admin users shouldn't access admin login
        navigate("/auth");
      }
    }
  }, [user, navigate]);

  // Rate limiting logic
  useEffect(() => {
    if (loginAttempts >= 3) {
      setIsBlocked(true);
      setBlockTimeRemaining(300); // 5 minutes
      
      const timer = setInterval(() => {
        setBlockTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsBlocked(false);
            setLoginAttempts(0);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [loginAttempts]);

  const form = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      username: "",
      password: "",
      adminCode: "",
    },
  });

  const handleAdminLogin = (data: AdminLoginFormValues) => {
    if (isBlocked) {
      toast({
        title: "Access Temporarily Blocked",
        description: `Too many failed attempts. Try again in ${Math.ceil(blockTimeRemaining / 60)} minutes.`,
        variant: "destructive",
      });
      return;
    }

    // Enhanced admin login with additional validation
    const adminLoginData = {
      username: data.username,
      password: data.password,
      isAdminLogin: true, // Flag to identify admin login attempts
    };

    loginMutation.mutate(adminLoginData, {
      onSuccess: (user) => {
        if (user.role !== "admin") {
          toast({
            title: "Access Denied",
            description: "Admin privileges required for this area.",
            variant: "destructive",
          });
          setLoginAttempts(prev => prev + 1);
          return;
        }
        
        // Log successful admin login
        console.log(`[SECURITY] Admin login successful: ${user.username} at ${new Date().toISOString()}`);
        
        toast({
          title: "Admin Access Granted",
          description: `Welcome back, ${user.firstName || user.username}!`,
        });
        
        navigate("/admin/dashboard");
      },
      onError: (error) => {
        setLoginAttempts(prev => prev + 1);
        
        // Log failed admin login attempt
        console.warn(`[SECURITY] Failed admin login attempt: ${data.username} at ${new Date().toISOString()}`);
        
        toast({
          title: "Authentication Failed",
          description: `Invalid credentials. ${3 - loginAttempts - 1} attempts remaining.`,
          variant: "destructive",
        });
      },
    });
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Security Notice */}
        <Alert className="border-amber-200 bg-amber-50">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            <strong>Restricted Area:</strong> This is a secure admin login. All access attempts are logged.
          </AlertDescription>
        </Alert>

        <Card className="shadow-2xl border-gray-200">
          <CardHeader className="space-y-1 pb-6">
            <div className="flex items-center justify-center mb-4">
              <div className="p-3 bg-red-100 rounded-full">
                <Shield className="h-8 w-8 text-red-600" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-center text-gray-900">
              Admin Access
            </CardTitle>
            <div className="flex items-center justify-center space-x-2">
              <Badge variant="destructive" className="text-xs">
                <Lock className="h-3 w-3 mr-1" />
                SECURE LOGIN
              </Badge>
              <Badge variant="outline" className="text-xs">
                <UserCheck className="h-3 w-3 mr-1" />
                ADMIN ONLY
              </Badge>
            </div>
            {siteConfig?.siteName && (
              <p className="text-center text-sm text-gray-600">
                {siteConfig.adminPanelName || `${siteConfig.siteName} Admin`}
              </p>
            )}
          </CardHeader>
          
          <CardContent>
            {isBlocked && (
              <Alert className="mb-6 border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  <strong>Access Blocked:</strong> Too many failed attempts. 
                  Try again in {formatTime(blockTimeRemaining)}.
                </AlertDescription>
              </Alert>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleAdminLogin)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700">Admin Username</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter admin username"
                          {...field}
                          disabled={isBlocked}
                          className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700">Admin Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter admin password"
                            {...field}
                            disabled={isBlocked}
                            className="border-gray-300 focus:border-red-500 focus:ring-red-500 pr-10"
                          />
                          <button
                            type="button"
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                            onClick={() => setShowPassword(!showPassword)}
                            disabled={isBlocked}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4 text-gray-400" />
                            ) : (
                              <Eye className="h-4 w-4 text-gray-400" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2.5"
                  disabled={loginMutation.isPending || isBlocked}
                >
                  {loginMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <Shield className="mr-2 h-4 w-4" />
                      Secure Admin Login
                    </>
                  )}
                </Button>
              </form>
            </Form>

            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="text-xs text-gray-500 space-y-1">
                <div className="flex justify-between">
                  <span>Failed Attempts:</span>
                  <span className={`font-medium ${loginAttempts >= 2 ? 'text-red-600' : 'text-gray-600'}`}>
                    {loginAttempts}/3
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Session Timeout:</span>
                  <span>30 days</span>
                </div>
                <p className="text-center mt-2 text-gray-400">
                  🔒 All login attempts are monitored and logged
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <a 
            href="/" 
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← Return to Store
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminAuthPage;