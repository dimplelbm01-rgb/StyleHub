

import React from "react";
import { Link } from "wouter";
import { useSiteConfig } from "@/hooks/use-site-config";
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const Footer = () => {
  const { config } = useSiteConfig();
    console.log("Footer config:", config, "Loading:");

  return (
    <footer className="bg-gradient-to-b from-neutral-900 to-black text-white">
      {/* Top Footer Banner */}
      <div className="bg-primary py-5">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center mb-4 md:mb-0">
              <Mail className="h-6 w-6 mr-2" />
              <p className="text-white font-medium">
                Sign up for our newsletter
              </p>
            </div>
            <div className="flex w-full md:w-auto max-w-md">
              <Input
                type="email"
                placeholder="Your email address"
                className="rounded-l-md border-white/20 bg-white/10 text-white placeholder:text-white/60 focus-visible:ring-primary"
              />
              <Button className="rounded-r-md bg-white text-primary hover:bg-white/90">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: About */}
          <div>
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
              {config?.siteLogo ? (
                <img
                  src={config.siteLogo}
                  className="h-10 w-50 object-contain"
                />
              ) : (
                <span className="text-2xl font-bold text-primary">
                  {config?.siteName || "StyleHub"}
                  <span className="text-primary"></span>
                </span>
              )}

            </h3>
            <p className="text-gray-300 mb-6 leading-relaxed">
              {config?.storeDescription || "Making fashion accessible and enjoyable for everyone with curated collections and personalized shopping experiences"}
            </p>

            {/* Contact Info */}
            <div className="space-y-4 mb-6">
              <div className="flex items-start">
                <MapPin className="h-5 w-5 text-primary mr-3 mt-0.5" />
                <p className="text-gray-300">
                  {config?.address||"123 Fashion Street, New York, NY 10001"}
                </p>
              </div>
              <div className="flex items-start">
                <Phone className="h-5 w-5 text-primary mr-3 mt-0.5" />
                <p className="text-gray-300"> {config?.contactPhone||"+105 89693"}</p>
              </div>
              <div className="flex items-start">
                <Mail className="h-5 w-5 text-primary mr-3 mt-0.5" />
                <p className="text-gray-300">{config?.contactEmail||"contact@stylehub.com"}</p>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex space-x-3">
              <a
                href="#"
                className="h-10 w-10 bg-white/10 hover:bg-primary rounded-full flex items-center justify-center transition-colors duration-200"
              >
                <Facebook size={18} />
              </a>
              <a
                href="#"
                className="h-10 w-10 bg-white/10 hover:bg-primary rounded-full flex items-center justify-center transition-colors duration-200"
              >
                <Twitter size={18} />
              </a>
              <a
                href="#"
                className="h-10 w-10 bg-white/10 hover:bg-primary rounded-full flex items-center justify-center transition-colors duration-200"
              >
                <Instagram size={18} />
              </a>
              <a
                href="#"
                className="h-10 w-10 bg-white/10 hover:bg-primary rounded-full flex items-center justify-center transition-colors duration-200"
              >
                <Linkedin size={18} />
              </a>
            </div>
          </div>

          {/* Column 2: Shop Categories */}
          <div>
            <h4 className="text-lg font-bold mb-6 relative inline-block">
              <span>Shop</span>
              <div className="h-1 w-10 bg-primary absolute -bottom-2 left-0"></div>
            </h4>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/category/women"
                  className="text-gray-300 hover:text-primary transition-colors duration-200 flex items-center group"
                >
                  <ArrowRight className="h-4 w-0 opacity-0 group-hover:w-4 group-hover:opacity-100 group-hover:mr-2 transition-all duration-200" />
                  Women
                </Link>
              </li>
              <li>
                <Link
                  href="/category/men"
                  className="text-gray-300 hover:text-primary transition-colors duration-200 flex items-center group"
                >
                  <ArrowRight className="h-4 w-0 opacity-0 group-hover:w-4 group-hover:opacity-100 group-hover:mr-2 transition-all duration-200" />
                  Men
                </Link>
              </li>
              <li>
                <Link
                  href="/category/kids"
                  className="text-gray-300 hover:text-primary transition-colors duration-200 flex items-center group"
                >
                  <ArrowRight className="h-4 w-0 opacity-0 group-hover:w-4 group-hover:opacity-100 group-hover:mr-2 transition-all duration-200" />
                  Kids
                </Link>
              </li>
              <li>
                <Link
                  href="/category/accessories"
                  className="text-gray-300 hover:text-primary transition-colors duration-200 flex items-center group"
                >
                  <ArrowRight className="h-4 w-0 opacity-0 group-hover:w-4 group-hover:opacity-100 group-hover:mr-2 transition-all duration-200" />
                  Accessories
                </Link>
              </li>
              <li>
                <Link
                  href="/products?new=true"
                  className="text-gray-300 hover:text-primary transition-colors duration-200 flex items-center group"
                >
                  <ArrowRight className="h-4 w-0 opacity-0 group-hover:w-4 group-hover:opacity-100 group-hover:mr-2 transition-all duration-200" />
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  href="/products?sale=true"
                  className="text-gray-300 hover:text-primary transition-colors duration-200 flex items-center group"
                >
                  <ArrowRight className="h-4 w-0 opacity-0 group-hover:w-4 group-hover:opacity-100 group-hover:mr-2 transition-all duration-200" />
                  Sale
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Help */}
          <div>
            <h4 className="text-lg font-bold mb-6 relative inline-block">
              <span>Help</span>
              <div className="h-1 w-10 bg-primary absolute -bottom-2 left-0"></div>
            </h4>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/customer-service"
                  className="text-gray-300 hover:text-primary transition-colors duration-200 flex items-center group"
                >
                  <ArrowRight className="h-4 w-0 opacity-0 group-hover:w-4 group-hover:opacity-100 group-hover:mr-2 transition-all duration-200" />
                  Customer Service
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="text-gray-300 hover:text-primary transition-colors duration-200 flex items-center group"
                >
                  <ArrowRight className="h-4 w-0 opacity-0 group-hover:w-4 group-hover:opacity-100 group-hover:mr-2 transition-all duration-200" />
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  href="/store-locator"
                  className="text-gray-300 hover:text-primary transition-colors duration-200 flex items-center group"
                >
                  <ArrowRight className="h-4 w-0 opacity-0 group-hover:w-4 group-hover:opacity-100 group-hover:mr-2 transition-all duration-200" />
                  Find a Store
                </Link>
              </li>
              <li>
                <Link
                  href="/legal"
                  className="text-gray-300 hover:text-primary transition-colors duration-200 flex items-center group"
                >
                  <ArrowRight className="h-4 w-0 opacity-0 group-hover:w-4 group-hover:opacity-100 group-hover:mr-2 transition-all duration-200" />
                  Legal & Privacy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Payment Methods */}
          <div>
            <h4 className="text-lg font-bold mb-6 relative inline-block">
              <span>Payment Methods</span>
              <div className="h-1 w-10 bg-primary absolute -bottom-2 left-0"></div>
            </h4>
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <div className="h-8 rounded-md overflow-hidden bg-white/10 px-4 py-1.5">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/100px-Mastercard-logo.svg.png"
                  alt="Mastercard"
                  className="h-5"
                />
              </div>
              <div className="h-8 rounded-md overflow-hidden bg-white/10 px-4 py-1.5">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/100px-Visa_Inc._logo.svg.png"
                  alt="Visa"
                  className="h-5"
                />
              </div>
              <div className="h-8 rounded-md overflow-hidden bg-white/10 px-4 py-1.5">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/100px-PayPal.svg.png"
                  alt="PayPal"
                  className="h-5"
                />
              </div>
              <div className="h-8 rounded-md overflow-hidden bg-white/10 px-4 py-1.5">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/American_Express_logo_%282018%29.svg/100px-American_Express_logo_%282018%29.svg.png"
                  alt="American Express"
                  className="h-5"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm mb-4 md:mb-0">
              {config?.footerText || `© ${new Date().getFullYear()} ${config?.siteName || "StyleHub"}. All Rights Reserved.`}
            </p>
            <div className="flex space-x-6">
              <Link
                href="/terms"
                className="text-gray-400 hover:text-primary text-sm transition-colors duration-200"
              >
                Terms & Conditions
              </Link>
              <Link
                href="/privacy"
                className="text-gray-400 hover:text-primary text-sm transition-colors duration-200"
              >
                Privacy Policy
              </Link>
              <Link
                href="/sitemap"
                className="text-gray-400 hover:text-primary text-sm transition-colors duration-200"
              >
                Sitemap
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
