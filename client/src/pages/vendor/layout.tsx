import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import VendorSidebar from "@/components/vendor/sidebar";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";

interface VendorLayoutProps {
  children: React.ReactNode;
}

const VendorLayout: React.FC<VendorLayoutProps> = ({ children }) => {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  
  // Check if the vendor profile is loading
  const { isLoading, isError } = useQuery({
    queryKey: ["/api/vendor/profile"],
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Access Denied</h1>
          <p className="mb-4">
            You need to be a registered vendor to access this area.
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => navigate("/auth")}
              className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
            >
              Login
            </button>
            <button
              onClick={() => navigate("/vendor/register")}
              className="px-4 py-2 bg-secondary text-white rounded hover:bg-secondary/90"
            >
              Register as Vendor
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <VendorSidebar />
      <div className="flex-1">
        <main className="p-2 md:p-4 w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default VendorLayout;