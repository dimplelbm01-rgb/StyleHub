import { useEffect } from "react";
import { useSiteConfig } from "./use-site-config";

export function useDynamicBranding() {
  const { config } = useSiteConfig();

  useEffect(() => {
    if (config) {
      // Update admin panel name
      const adminPanelElement = document.getElementById("admin-panel-name");
      if (adminPanelElement && config.adminPanelName) {
        adminPanelElement.innerHTML = config.adminPanelName.includes("Admin") 
          ? config.adminPanelName 
          : `${config.adminPanelName}<span class="text-blue-400">Admin</span>`;
      }

      // Update vendor panel name
      const vendorPanelElement = document.getElementById("vendor-panel-name");
      if (vendorPanelElement && config.vendorPanelName) {
        vendorPanelElement.innerHTML = config.vendorPanelName.includes("Vendor") 
          ? config.vendorPanelName 
          : `${config.vendorPanelName}<span class="text-green-400">Vendor</span>`;
      }

      // Update page title
      if (config.siteName) {
        document.title = config.siteName;
      }

      // Update favicon if provided
      if (config.favicon) {
        const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
        if (favicon) {
          favicon.href = config.favicon;
        } else {
          const newFavicon = document.createElement('link');
          newFavicon.rel = 'icon';
          newFavicon.href = config.favicon;
          document.head.appendChild(newFavicon);
        }
      }

      // Update CSS custom properties for colors
      if (config.primaryColor) {
        document.documentElement.style.setProperty('--primary-color', config.primaryColor);
      }
      if (config.secondaryColor) {
        document.documentElement.style.setProperty('--secondary-color', config.secondaryColor);
      }
    }
  }, [config]);

  return config;
}