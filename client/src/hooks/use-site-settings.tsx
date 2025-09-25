import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "./use-toast";

export type SiteSettings = {
  password_reset: {
    token_expiry_hours: number;
    min_password_length: number;
    require_uppercase: boolean;
    require_number: boolean;
    require_special: boolean;
  };
  languages: {
    default: string;
    available: string[];
    enabled: string[];
  };
  currencies: {
    default: string;
    available: string[];
    enabled: string[];
    format: string;
    decimal_separator: string;
    decimal_precision: number;
    auto_conversion: boolean;
  };
};

type SettingKey = keyof SiteSettings;

export function useSiteSettings() {
  const { toast } = useToast();
  
  // Query to get all settings
  const { data: settings, isLoading, error } = useQuery<SiteSettings>({
    queryKey: ["/api/settings"],
  });

  // Function to get a specific setting by key
  const getSetting = <K extends SettingKey>(key: K): SiteSettings[K] | undefined => {
    return settings?.[key];
  };

  // Mutation to update a setting (admin only)
  const updateSetting = useMutation({
    mutationFn: async ({ key, value }: { key: SettingKey; value: any }) => {
      const res = await fetch(`/api/admin/settings/${key}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ value }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to update setting");
      }

      return res.json();
    },
    onSuccess: (_, variables) => {
      // Invalidate the settings query to refetch the data
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      
      toast({
        title: "Setting updated",
        description: `${variables.key} has been updated successfully.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update setting",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    settings,
    isLoading,
    error,
    getSetting,
    updateSetting,
  };
}
