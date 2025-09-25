import React from "react";
import { Route, Redirect, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";

interface VendorRouteProps {
  component: React.ComponentType<any>;
  path: string;
}

export const VendorRoute: React.FC<VendorRouteProps> = ({
  component: Component,
  path,
  ...rest
}) => {
  const { user, isLoading } = useAuth();
  const [, navigate] = useLocation();

  if (isLoading) {
    // Show loading state while checking authentication
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Route
      path={path}
      {...rest}
      component={(props: any) => {
        // Check if user is logged in and has vendor or admin role
        if (!user) {
          // Redirect to login page with a return URL
          const returnTo = encodeURIComponent(window.location.pathname);
          return <Redirect to={`/auth?redirect=${returnTo}`} />;
        }

        // If user is a vendor or an admin, allow access to the vendor pages
        // Admin can do everything a vendor can do
        if (user.role === "vendor" || user.role === "admin") {
          return <Component {...props} />;
        }

        // If user is logged in but not a vendor or admin, redirect to home
        return <Redirect to="/" />;
      }}
    />
  );
};