import { useEffect } from "react";
import { useSiteConfig } from "./use-site-config";

export function useDynamicSiteMeta() {
  const { config } = useSiteConfig();

  useEffect(() => {
    if (config) {
      // Update page title
      if (config.siteName) {
        const titleElement = document.getElementById('dynamic-title');
        if (titleElement) {
          titleElement.textContent = `${config.siteName} - ${config.siteTagline || 'Modern Fashion E-commerce'}`;
        } else {
          document.title = `${config.siteName} - ${config.siteTagline || 'Modern Fashion E-commerce'}`;
        }
      }

      // Update meta description
      if (config.seoMetaDescription) {
        let metaDescription = document.querySelector('meta[name="description"]') as HTMLMetaElement;
        if (!metaDescription) {
          metaDescription = document.createElement('meta');
          metaDescription.name = 'description';
          document.head.appendChild(metaDescription);
        }
        metaDescription.content = config.seoMetaDescription;
      }

      // Update favicon if provided
      if (config.favicon) {
        let favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
        if (!favicon) {
          favicon = document.createElement('link');
          favicon.rel = 'icon';
          document.head.appendChild(favicon);
        }
        favicon.href = config.favicon;
      }

      // Update CSS custom properties for dynamic colors
      if (config.primaryColor || config.secondaryColor) {
        const root = document.documentElement;
        if (config.primaryColor) {
          root.style.setProperty('--primary', config.primaryColor);
        }
        if (config.secondaryColor) {
          root.style.setProperty('--secondary', config.secondaryColor);
        }
      }
    }
  }, [config]);

  return config;
}