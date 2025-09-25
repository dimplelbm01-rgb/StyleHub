import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface RegionalSettings {
  defaultCountry: string;
  defaultLanguage: string;
  supportedLanguages: string[];
  timezone: string;
  defaultCurrency: string;
  enableMultiCurrency: boolean;
  supportedCurrencies: string[];
  currencyDisplayFormat: string;
  dateFormat: string;
  timeFormat: string;
  numberFormat: string;
  addressFormat: string;
  measurementUnit: string;
  weightUnit: string;
  dimensionUnit: string;
  temperatureUnit: string;
}

export function useRegionalSettings() {
  return useQuery<RegionalSettings>({
    queryKey: ["/api/regional-settings"],
    queryFn: async () => {
      const response = await fetch("/api/regional-settings", {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to fetch regional settings");
      }
      return response.json();
    },
  });
}

export function useUpdateRegionalSettings() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (settings: Partial<RegionalSettings>) => {
      console.log('Saving regional settings:', settings);
      
      const response = await fetch("/api/regional-settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error occurred' }));
        throw new Error(errorData.message || `Failed to update regional settings (${response.status})`);
      }

      const result = await response.json();
      console.log('Regional settings saved successfully:', result);
      return result;
    },
    onSuccess: (data) => {
      // Invalidate and refetch regional settings
      queryClient.invalidateQueries({ queryKey: ["/api/regional-settings"] });
      // Also update the regional context if it exists
      queryClient.setQueryData(["/api/regional-settings"], data);
      
      toast({
        title: "Success",
        description: "Regional settings have been saved and applied successfully",
      });
    },
    onError: (error: Error) => {
      console.error('Failed to save regional settings:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save regional settings",
        variant: "destructive",
      });
    },
  });
}