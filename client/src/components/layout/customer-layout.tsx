import React from "react";
import { useLocation } from "wouter";
import Navbar from "./navbar";
import Footer from "./footer";
import { MobileBottomNav } from "./mobile-bottom-nav";

interface CustomerLayoutProps {
  children: React.ReactNode;
}

export const CustomerLayout: React.FC<CustomerLayoutProps> = ({ children }) => {
  const [location] = useLocation();

  // Don't show header/footer on auth page
  const showHeaderFooter = location !== "/auth";

  return (
    <div className="min-h-screen flex flex-col">
      {showHeaderFooter && <Navbar />}
      
      <main className={`flex-grow ${showHeaderFooter ? 'pb-20 md:pb-0' : ''}`}>
        {children}
      </main>
      
      {showHeaderFooter && (
        <div className="hidden md:block">
          <Footer />
        </div>
      )}
      <MobileBottomNav />
    </div>
  );
};