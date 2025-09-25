import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { useAuth, AuthProvider } from "@/hooks/use-auth";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { useDynamicSiteMeta } from "@/hooks/use-dynamic-site-meta";
import { useDynamicBranding } from "@/hooks/use-dynamic-branding";
import { Loader2 } from "lucide-react";
import Finance from "@/pages/admin/finance";
import React, { Suspense, useEffect } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeContextProvider } from "@/contexts/theme-context";
import { CustomerLayout } from "@/components/layout/customer-layout";
import { SheetProvider } from "@/contexts/sheet-context";
import { CartProvider } from "@/hooks/use-cart-context"; // Import CartProvider
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import "@/i18n/config";
import NotFound from "@/pages/not-found";

// Customer/User pages
import HomePage from "@/pages/home-page";
import AuthPage from "@/pages/auth-page";
import ProductsPage from "@/pages/products-page";
import ProductDetailsPage from "@/pages/product-details-page";
import CartPage from "@/pages/cart-page";
import WishlistPage from "@/pages/wishlist-page";
import CheckoutPage from "@/pages/checkout";
import CategoriesPage from "@/pages/categories-page";
import DebugLogin from "@/pages/debug-login";
import AdminAuthPage from "@/pages/admin-auth";

// We'll create these account pages
import AccountPage from "@/pages/user/account/account-page";
import AccountSettingsPage from "@/pages/user/account/settings-page";
import OrdersPage from "@/pages/user/account/orders-page";
import OrderDetailsPage from "@/pages/user/account/order-details-page";

// Admin pages
import AdminLayout from "@/pages/admin/layout";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminProducts from "@/pages/admin/products/products";
import AdminOrders from "@/pages/admin/orders/orders";
import AdminCustomers from "@/pages/admin/customers/customers";
import AdminUsers from "@/pages/admin/users";
import Refunds from "@/pages/admin/refunds";
import Analytics from "@/pages/admin/analytics";
import Support from "@/pages/admin/support";

import { ProtectedRoute, AdminRoute } from "@/lib/protected-route";
import { VendorRoute } from "@/lib/vendor-route";
import AdminAddProduct from "./pages/admin/products/add";

// Vendor pages
import VendorDashboard from "@/pages/vendor/dashboard";
import VendorProducts from "@/pages/vendor/products";
import AddProduct from "@/pages/vendor/products/add";
import EditProduct from "@/pages/vendor/products/edit";
import VendorOrders from "@/pages/vendor/orders";
import VendorOrderDetail from "@/pages/vendor/orders/[id]";
import VendorCustomers from "@/pages/vendor/customers";
import VendorReviews from "@/pages/vendor/reviews";
import VendorAnalytics from "@/pages/vendor/analytics";
import VendorPayments from "@/pages/vendor/payments";
import VendorProductPayments from "@/pages/vendor/product-payments";

import VendorRegister from "@/pages/vendor/register";
import VendorProfileSettings from "@/pages/vendor/profile";
import AllReport from "./pages/admin/report/allreport";

// Import RegionalProvider
import { RegionalProvider } from "@/contexts/regional-context";

// Import ProductSettingsProvider
import { ProductSettingsProvider } from "./hooks/use-product-settings";
import { PublicProductSettingsProvider } from "@/hooks/use-product-settings-public";
import { startDOMDebugger } from "./hooks/servic_translater";
import BrandPage from "./pages/Brand/BrandPage";
import StoreSettingPage from "./pages/StoreSettings/StoreSettingPage";
import OrderSettingPage from "./pages/StoreSettings/OrderSettingPage";
import GeneralSettingPage from "./pages/StoreSettings/GeneralSettingPage";

function CustomerRouter() {
  return (
    <CustomerLayout>
      <Switch>
        <Route path="/" component={() => <HomePage />} />
        <Route path="/auth" component={() => <AuthPage />} />
        <Route path="/admin-auth" component={() => <AdminAuthPage />} />
        <Route path="/debug-login" component={() => <DebugLogin />} />
        <Route path="/categories" component={() => <CategoriesPage />} />
        <Route path="/products" component={() => <ProductsPage />} />
        <Route path="/category/:slug" component={() => <ProductsPage />} />
        <Route path="/product/:slug" component={() => <ProductDetailsPage />} />
        <Route path="/cart" component={() => <CartPage />} />
        <ProtectedRoute path="/wishlist" component={() => <WishlistPage />} />
        <ProtectedRoute path="/checkout" component={() => <CheckoutPage />} />

        {/* User Account Pages */}
        <ProtectedRoute path="/account" component={() => <AccountPage />} />
        <ProtectedRoute
          path="/account/settings"
          component={() => <AccountSettingsPage />}
        />
        <ProtectedRoute path="/account/orders" component={() => <OrdersPage />} />
        <ProtectedRoute path="/account/orders/:id" component={() => <OrderDetailsPage />} />
        <ProtectedRoute
          path="/account/orders/:orderId/tracking"
          component={() => {
            const OrderTrackingPage = React.lazy(
              () => import("@/pages/user/account/order-tracking"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <OrderTrackingPage />
              </Suspense>
            );
          }}
        />

      {/* Order Tracking */}
      <Route
        path="/track"
        component={() => {
          const TrackingPage = React.lazy(() => import("@/pages/tracking"));
          return (
            <Suspense
              fallback={
                <div className="flex justify-center items-center h-96">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              }
            >
              <TrackingPage />
            </Suspense>
          );
        }}
      />
      <Route
        path="/track/:trackingNumber"
        component={() => {
          const TrackingPage = React.lazy(() => import("@/pages/tracking"));
          return (
            <Suspense
              fallback={
                <div className="flex justify-center items-center h-96">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              }
            >
              <TrackingPage />
            </Suspense>
          );
        }}
        />

        {/* Admin Entry Point */}
        <Route
          path="/admin"
          component={() => <Redirect to="/admin/dashboard" />}
        />

        {/* Fallback to 404 */}
        <Route component={() => <NotFound />} />
      </Switch>
    </CustomerLayout>
  );
}

function AdminRouter() {
  return (
    <AdminLayout>
      <Switch>
        <AdminRoute path="/admin/dashboard" component={() => <AdminDashboard />} />

        {/* Products Management */}
        <AdminRoute path="/admin/products" component={() => <AdminProducts />} />
        <AdminRoute
          path="/admin/vendor-products"
          component={() => {
            const VendorProductsPage = React.lazy(
              () => import("@/pages/admin/vendor-products"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <VendorProductsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute path="/admin/products/add" component={() => <AdminAddProduct />} />
        <AdminRoute
          path="/admin/products/details/:id"
          component={() => {
            const AdminProductDetails = React.lazy(
              () => import("@/pages/admin/products/product-details"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <AdminProductDetails />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/products/edit/:id"
          component={() => {
            const EditProductPage = React.lazy(
              () => import("@/pages/admin/products/edit-product"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <EditProductPage />
              </Suspense>
            );
          }}
        />

        {/* Inventory Management */}
        <AdminRoute
          path="/admin/inventory"
          component={() => {
            const InventoryPage = React.lazy(
              () => import("@/pages/admin/inventory"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <InventoryPage />
              </Suspense>
            );
          }}
        />

        {/* Categories Management */}
        <AdminRoute
          path="/admin/categories"
          component={() => {
            const CategoryHierarchy = React.lazy(
              () => import("@/pages/admin/categories/categories"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <CategoryHierarchy />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/categories/multi-level"
          component={() => {
            const MultiLevelCategoryManager = React.lazy(
              () => import("@/pages/admin/categories/multi-level-manager"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <MultiLevelCategoryManager />
              </Suspense>
            );
          }}
        />

        <AdminRoute
          path="/admin/detail-categories"
          component={() => {
            const DetailCategoriesManager = React.lazy(
              () => import("@/pages/admin/categories/detail-categories"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <DetailCategoriesManager />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/categories/level-4-plus"
          component={() => {
            const LevelSpecificManager = React.lazy(
              () => import("@/pages/admin/categories/level-specific-manager"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <LevelSpecificManager targetLevel={4} operation="view" />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/categories/detail-categories"
          component={() => {
            const DetailCategoriesManager = React.lazy(
              () => import("@/pages/admin/categories/detail-categories"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <DetailCategoriesManager />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/categories/legacy"
          component={() => {
            const CategoriesPage = React.lazy(
              () => import("@/pages/admin/categories/categories"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <CategoriesPage />
              </Suspense>
            );
          }}
        />

        {/* Subcategories Management */}
        <AdminRoute
          path="/admin/subcategories"
          component={() => {
            const SubcategoriesPage = React.lazy(
              () => import("@/pages/admin/subcategories"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <SubcategoriesPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/categories/add"
          component={() => {
            const AddCategoryPage = React.lazy(
              () => import("@/pages/admin/categories/add-category"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <AddCategoryPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/categories/edit/:id"
          component={() => {
            const EditCategoryPage = React.lazy(
              () => import("@/pages/admin/categories/edit-category"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <EditCategoryPage />
              </Suspense>
            );
          }}
        />

        {/* Orders Management */}
        <AdminRoute path="/admin/orders" component={() => <AdminOrders />} />
        <AdminRoute
          path="/admin/orders/:id"
          component={() => {
            const OrderDetailPage = React.lazy(
              () => import("@/pages/admin/orders/[id]"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <OrderDetailPage />
              </Suspense>
            );
          }}
        />

        {/* Customers Management */}
        <AdminRoute path="/admin/customers" component={() => <AdminCustomers />} />
        <AdminRoute
          path="/admin/customers/:id"
          component={() => {
            const UserDetailsPage = React.lazy(
              () => import("@/pages/admin/users/user-details"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <UserDetailsPage />
              </Suspense>
            );
          }}
        />

        {/* Reviews Management */}
        <AdminRoute
          path="/admin/reviews"
          component={() => {
            const ReviewsPage = React.lazy(
              () => import("@/pages/admin/reviews-page"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <ReviewsPage />
              </Suspense>
            );
          }}
        />

        {/* Coupons Management */}
        <AdminRoute
          path="/admin/coupons"
          component={() => {
            const CouponsPage = React.lazy(
              () => import("@/pages/admin/coupons/coupons"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <CouponsPage />
              </Suspense>
            );
          }}
        />
        {/* Brand Mode */}
          <AdminRoute path="/admin/brandmode" component={() => <BrandPage />} />
          {/* store setting */}
          <AdminRoute path="/admin/storeSetting" component={() => <StoreSettingPage />} />
          {/* order setting */}
           <AdminRoute path="/admin/orderSetting" component={() => <OrderSettingPage />} />

           {/* GENERAL SETTING */}
           <AdminRoute path="/admin/settings/general/smtp" component={() => <GeneralSettingPage />} />
        <AdminRoute
          path="/admin/coupons/add"
          component={() => {
            const AddCouponPage = React.lazy(
              () => import("@/pages/admin/coupons/add-coupon"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <AddCouponPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/coupons/edit/:id"
          component={() => {
            const EditCouponPage = React.lazy(
              () => import("@/pages/admin/coupons/edit-coupon"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <EditCouponPage />
              </Suspense>
            );
          }}
        />
        {/* Vendors Management */}
        <AdminRoute
          path="/admin/vendors"
          component={() => {
            const VendorsPage = React.lazy(
              () => import("@/pages/admin/vendors-page"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <VendorsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/vendors/new"
          component={() => {
            const NewVendorPage = React.lazy(
              () => import("@/pages/admin/new-vendor-page"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <NewVendorPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/vendors/:id/edit"
          component={() => {
            const EditVendorPage = React.lazy(
              () => import("@/pages/admin/edit-vendor-page"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <EditVendorPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/vendors/detail/:slug"
          component={() => {
            const VendorDetailPage = React.lazy(
              () => import("@/pages/admin/vendor-detail-page"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <VendorDetailPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/vendor-analytics"
          component={() => {
            const VendorAnalyticsPage = React.lazy(
              () => import("@/pages/admin/vendor-analytics"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <VendorAnalyticsPage />
              </Suspense>
            );
          }}
        />

        {/* Users Management */}
        <AdminRoute path="/admin/users" component={() => <AdminUsers />} />
        <AdminRoute
          path="/admin/users/:id"
          component={() => {
            const UserDetailsPage = React.lazy(
              () => import("@/pages/admin/users/user-details"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <UserDetailsPage />
              </Suspense>
            );
          }}
        />

        {/* Finance Management */}
        <AdminRoute path="/admin/finance" component={() => <Finance />} />
        <AdminRoute
          path="/admin/payouts"
          component={() => {
            const AdminPayoutsPage = React.lazy(
              () => import("@/pages/admin/payouts/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <AdminPayoutsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/commission-settings"
          component={() => {
            const CommissionSettingsPage = React.lazy(
              () => import("@/pages/admin/commission-settings"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <CommissionSettingsPage />
              </Suspense>
            );
          }}
        />

        {/* Shipping Management */}
        <AdminRoute
          path="/admin/shipping"
          component={() => {
            const AdminShippingPage = React.lazy(
              () => import("@/pages/admin/shipping/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <AdminShippingPage />
              </Suspense>
            );
          }}
        />

        {/* Refund Management */}
        <AdminRoute path="/admin/refunds" component={() => <Refunds />} />

        {/* Reports & Analytics */}
        <AdminRoute path="/admin/analytics" component={() => <Analytics />} />

        {/* Settings */}
        <AdminRoute
          path="/admin/settings"
          component={() => {
            const SettingsIndexPage = React.lazy(
              () => import("@/pages/admin/settings/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <SettingsIndexPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/payment"
          component={() => {
            const PaymentSettingsPage = React.lazy(
              () => import("@/pages/admin/settings/payment"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <PaymentSettingsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/general"
          component={() => {
            const GeneralSettingsPage = React.lazy(
              () => import("@/pages/admin/settings/general"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <GeneralSettingsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/general/store-info"
          component={() => {
            const StoreInfoPage = React.lazy(
              () => import("@/pages/admin/settings/general/store-info"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <StoreInfoPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/general/regional"
          component={() => {
            const RegionalSettingsPage = React.lazy(
              () => import("@/pages/admin/settings/general/regional"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <RegionalSettingsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/general/business-hours"
          component={() => {
            const BusinessHoursPage = React.lazy(
              () => import("@/pages/admin/settings/general/business-hours"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <BusinessHoursPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/branding"
          component={() => {
            const BrandingSettingsPage = React.lazy(
              () => import("@/pages/admin/settings/branding"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <BrandingSettingsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/email"
          component={() => {
            const SettingsPage = React.lazy(
              () => import("@/pages/admin/settings-page"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <SettingsPage />
              </Suspense>
            );
          }}
        />

        <AdminRoute
          path="/admin/settings/language"
          component={() => {
            const LanguageSettingsPage = React.lazy(
              () => import("@/pages/admin/settings/language"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <LanguageSettingsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/store"
          component={() => {
            const StoreConfigurationPage = React.lazy(
              () => import("@/pages/admin/settings/store/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <StoreConfigurationPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/products"
          component={() => {
            const ProductsInventoryPage = React.lazy(
              () => import("@/pages/admin/settings/products/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <ProductsInventoryPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/products/settings"
          component={() => {
            const ProductSettingsPage = React.lazy(
              () => import("@/pages/admin/settings/products/settings"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <ProductSettingsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/orders"
          component={() => {
            const OrdersFulfillmentPage = React.lazy(
              () => import("@/pages/admin/settings/orders/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <OrdersFulfillmentPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/shipping"
          component={() => {
            const ShippingDeliveryPage = React.lazy(
              () => import("@/pages/admin/settings/shipping/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <ShippingDeliveryPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/marketing"
          component={() => {
            const CustomersMarketingPage = React.lazy(
              () => import("@/pages/admin/settings/marketing/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <CustomersMarketingPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/security"
          component={() => {
            const SecurityCompliancePage = React.lazy(
              () => import("@/pages/admin/settings/security/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <SecurityCompliancePage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/integrations"
          component={() => {
            const IntegrationsAPIsPage = React.lazy(
              () => import("@/pages/admin/settings/integrations/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <IntegrationsAPIsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/system"
          component={() => {
            const SystemPerformancePage = React.lazy(
              () => import("@/pages/admin/settings/system/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <SystemPerformancePage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/settings/advanced"
          component={() => {
            const AdvancedSettingsPage = React.lazy(
              () => import("@/pages/admin/settings/advanced/index"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <AdvancedSettingsPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/demo-form"
          component={() => {
            const DemoFormPage = React.lazy(
              () => import("@/pages/admin/demo-form"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <DemoFormPage />
              </Suspense>
            );
          }}
        />
        <AdminRoute
          path="/admin/contact-settings"
          component={() => {
            const ContactSettingsPage = React.lazy(
              () => import("@/pages/admin/contact-settings"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <ContactSettingsPage />
              </Suspense>
            );
          }}
        />

        {/* Support Module */}
        <AdminRoute path="/admin/support" component={() => <Support />} />

          <AdminRoute path="/admin/report/allreport" component={AllReport} />

        {/* Fallback for admin routes */}
        <Route
          path="/admin/*"
          component={() => <Redirect to="/admin/dashboard" />}
        />

          <AdminRoute
          path="/admin/settings/branding"
          component={() => {
            const BrandingSettingsPage = React.lazy(
              () => import("@/pages/admin/settings/branding"),
            );
            return (
              <Suspense
                fallback={
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <BrandingSettingsPage />
              </Suspense>
            );
          }}
        />
      </Switch>
    </AdminLayout>
  );
}

function AppRouter() {
  const [location] = useLocation();

  // Determine if we're in the admin or vendor area
  const isAdminRoute = location.startsWith("/admin");
  const isVendorRoute = location.startsWith("/vendor");

  if (isAdminRoute) {
    return <AdminRouter />;
  } else if (isVendorRoute) {
    return <VendorRouter />;
  } else {
    return <CustomerRouter />;
  }
}

function VendorRouter() {
  return (
    <Switch>
      <VendorRoute path="/vendor" component={() => <VendorDashboard />} />
      <VendorRoute path="/vendor/dashboard" component={() => <VendorDashboard />} />
      <VendorRoute path="/vendor/products" component={() => <VendorProducts />} />
      <VendorRoute path="/vendor/products/add" component={() => <AddProduct />} />
      <VendorRoute path="/vendor/products/edit/:id" component={() => <EditProduct />} />
      <VendorRoute path="/vendor/orders" component={() => <VendorOrders />} />
      <VendorRoute path="/vendor/orders/:id" component={() => <VendorOrderDetail />} />
      <VendorRoute
        path="/vendor/shipping"
        component={() => {
          const VendorShippingPage = React.lazy(
            () => import("@/pages/vendor/shipping"),
          );
          return (
            <Suspense
              fallback={
                <div className="flex justify-center items-center h-96">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              }
            >
              <VendorShippingPage />
            </Suspense>
          );
        }}
      />
      <VendorRoute path="/vendor/customers" component={() => <VendorCustomers />} />
      <VendorRoute path="/vendor/reviews" component={() => <VendorReviews />} />
      <VendorRoute path="/vendor/analytics" component={() => <VendorAnalytics />} />
      <VendorRoute path="/vendor/payments" component={() => <VendorPayments />} />
      <VendorRoute path="/vendor/product-payments" component={() => <VendorProductPayments />} />

      <VendorRoute path="/vendor/profile" component={() => <VendorProfileSettings />} />
      <Route path="/vendor/register" component={() => <VendorRegister />} />
      <Route
        path="/vendor/*"
        component={() => <Redirect to="/vendor/dashboard" />}
      />
    </Switch>
  );
}

function App() {
  useEffect(() => {
startDOMDebugger();
 }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeContextProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
          >
            <LanguageProvider>
              <CartProvider>
                <SheetProvider>
                  <TooltipProvider>
                    <RegionalProvider>
                      <ProductSettingsProvider>
                        <PublicProductSettingsProvider>
                          <Toaster />
                          <AppRouter />
                        </PublicProductSettingsProvider>
                      </ProductSettingsProvider>
                    </RegionalProvider>
                  </TooltipProvider>
                </SheetProvider>
              </CartProvider>
            </LanguageProvider>
          </ThemeProvider>
        </ThemeContextProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;