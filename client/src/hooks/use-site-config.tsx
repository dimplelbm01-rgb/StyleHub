import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "./use-toast";
import React from "react";

export type SiteConfig = {
  id?: number;
  siteName: string;
  siteTagline?: string;
  siteLogo?: string;
  adminPanelName: string;
  adminLogo?: string;
  vendorPanelName: string;
  vendorLogo?: string;
  favicon?: string;
  primaryColor: string;
  secondaryColor: string;
  footerText?: string;
  storeDescription?: string; // Brief description of your business for SEO purposes and customer information
  storeOwnerName?: string; // Name of the business owner for contact purposes
  businessRegistrationNumber?: string; // Registration number for the business
  // Contact Information
  primaryEmail?: string;
  supportEmail?: string;
  primaryPhone?: string;
  secondaryPhone?: string;
  faxNumber?: string;
  businessAddress?: string;
  returnAddress?: string;
  // Legacy fields for backward compatibility
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  socialMedia?: any;
  seoMetaTitle?: string;
  seoMetaDescription?: string;
  isMaintenanceMode?: boolean;
  maintenanceMessage?: string;
  updatedAt?: string;
};

export function useSiteConfig() {
  const { toast } = useToast();

  // Query to get site configuration
  const { data: config, isLoading, error } = useQuery<SiteConfig>({
    queryKey: ["/api/site-config"],
    queryFn: async () => {
      console.log("Making API call to /api/site-config");
      
      const response = await fetch("/api/site-config");
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log("API response received:", data);
      return data;
    },
    // Optional: Add these for better UX
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  React.useEffect(() => {
    console.log("useSiteConfig hook mounted");
    console.log("Current config state:", { config, isLoading, error });
  }, [config, isLoading, error]);

  // Mutation to update site configuration (admin only)
  const updateConfig = useMutation({
    mutationFn: async (configData: Partial<SiteConfig>) => {
      const res = await fetch("/api/site-config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(configData),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to update configuration");
      }

      return res.json();
    },
    onSuccess: () => {
      // Invalidate the config query to refetch the data
      queryClient.invalidateQueries({ queryKey: ["/api/site-config"] });

      toast({
        title: "Configuration updated",
        description: "Your site configuration has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update configuration",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    config,
    isLoading,
    error,
    updateConfig,
  };
}