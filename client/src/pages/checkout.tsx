import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { Cart } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart-context";


import { Loader2, CreditCard, Truck, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { calculateCartTotal, formatPrice } from "@/lib/utils";
import OrderSuccessPopup from "@/components/order-success-popup";

// Import Stripe libraries
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

// Define payment gateway interface
interface PaymentGateway {
  id: number;
  name: string;
  type: string;
  isDefault: boolean;
  publicConfig: Record<string, string>;
}

const CheckoutPage: React.FC = () => {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();

  // Fetch available payment gateways
  const { data: paymentGateways, isLoading: gatewaysLoading } = useQuery<
    PaymentGateway[]
  >({
    queryKey: ["/api/payment-gateways"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    address: user?.address || "",
    city: user?.city || "",
    state: user?.state || "",
    zipCode: user?.zipCode || "",
    country: user?.country || "India",
    phone: user?.phone || "",
    paymentMethod: "credit_card",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [useSavedAddress, setUseSavedAddress] = useState(false);

  // Fetch cart data
  const { data: cart, isLoading: cartLoading } = useQuery<Cart>({
    queryKey: ["/api/cart"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Create order mutation
  // Create order mutation
  const createOrderMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/orders", data);
      return res.json();
    },
    onSuccess: (orderData) => {
      // After creating the order successfully, store the order ID and process the payment
      setClientOrderId(orderData.id);

      // After creating the order successfully, process the payment
      if (formData.paymentMethod === "cash_on_delivery") {
        // For cash on delivery, just display success popup
        //  queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
        // Show the order success popup
        setShowOrderSuccess(true);
      } else {
        // For other payment methods, initialize the payment
        processingPaymentMutation.mutate({
          paymentMethod: formData.paymentMethod,
          amount: total,
          orderId: orderData.id,
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error placing order",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // States for Stripe checkout and order completion
  const [stripePromise, setStripePromise] = useState<any>(null);
  const [clientSecret, setClientSecret] = useState<string>("");
  const [showStripeForm, setShowStripeForm] = useState(false);
  const [clientOrderId, setClientOrderId] = useState<number | null>(null);
  const [showOrderSuccess, setShowOrderSuccess] = useState(false);

  // Payment handling functions
  const handleStripePayment = (clientSecret: string) => {
    // Get Stripe public key from payment gateway config
    const stripeGateway = paymentGateways?.find(
      (gateway) => gateway.type === "stripe",
    );
    if (!stripeGateway) {
      toast({
        title: "Stripe configuration missing",
        description: "Please contact support for assistance.",
        variant: "destructive",
      });
      return;
    }

    const publicKey = stripeGateway.publicConfig.publicKey;
    if (!publicKey) {
      toast({
        title: "Stripe public key missing",
        description: "Please contact support for assistance.",
        variant: "destructive",
      });
      return;
    }

    // Load Stripe and show payment form
    setStripePromise(loadStripe(publicKey));
    setClientSecret(clientSecret);
    setShowStripeForm(true);
  };

  const handlePaypalPayment = (paymentData: any) => {
    // Open PayPal in a new window or redirect
    const { clientId, orderId } = paymentData;
    const paypalWindow = window.open(
      `https://www.paypal.com/checkoutnow?token=${orderId}`,
      "_blank",
    );

    // Set up a listener to check payment status periodically
    const checkInterval = setInterval(async () => {
      try {
        const response = await apiRequest(
          "GET",
          `/api/payment/status/${orderId}`,
        );
        const status = await response.json();

        if (status.paymentStatus === "paid") {
          clearInterval(checkInterval);
          if (paypalWindow) paypalWindow.close();

          // Show success message
          queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
          toast({
            title: "Payment successful",
            description: "Thank you for your purchase!",
          });
          navigate("/");
          // Show the order success popup
          setShowOrderSuccess(true);
        }
      } catch (error) {
        console.error("Error checking payment status:", error);
      }
    }, 3000); // Check every 3 seconds

    // Stop checking after 5 minutes
    setTimeout(() => {
      clearInterval(checkInterval);
    }, 300000);
  };

  const handleRazorpayPayment = (paymentData: any) => {
    const { keyId, orderId, amount } = paymentData;

    // Create Razorpay order options
    const options = {
      key: keyId,
      amount: amount * 100, // Razorpay expects amount in smallest currency unit
      currency: "USD",
      name: "StyleHub",
      description: "Payment for your order",
      order_id: orderId,
      handler: function (response: any) {
        // Verify payment on the server
        apiRequest("POST", "/api/payment/verify", {
          paymentId: response.razorpay_payment_id,
          orderId: orderId,
          signature: response.razorpay_signature,
        }).then(() => {
          // Show success message
          queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
          toast({
            title: "Payment successful",
            description: "Thank you for your purchase!",
          });
          navigate("/");
          // Show the order success popup
          setShowOrderSuccess(true);
        });
      },
      prefill: {
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        contact: formData.phone,
      },
      theme: {
        color: "#3399cc",
      },
    };

    // Initialize and open Razorpay checkout
    // Note: In a production app, we'd load the Razorpay SDK first
    const razorpayWindow =
      (window as any).Razorpay && new (window as any).Razorpay(options);
    if (razorpayWindow) {
      razorpayWindow.open();
    } else {
      toast({
        title: "Razorpay SDK not loaded",
        description: "Please try a different payment method.",
        variant: "destructive",
      });
    }
  };

  const handleFlutterwavePayment = (paymentData: any) => {
    const { publicKey, orderId } = paymentData;

    // Configure Flutterwave checkout
    const config = {
      public_key: publicKey,
      tx_ref: orderId,
      amount: total,
      currency: "USD",
      payment_options: "card,ussd,mpesa",
      customer: {
        email: formData.email,
        phone_number: formData.phone,
        name: `${formData.firstName} ${formData.lastName}`,
      },
      customizations: {
        title: "StyleHub",
        description: "Payment for your order",
        logo: "https://stylehub.com/logo.png",
      },
      callback: function (response: any) {
        // Verify payment on the server
        apiRequest("POST", "/api/payment/verify", {
          transactionId: response.transaction_id,
          orderId: orderId,
        }).then(() => {
          // Show success message
          queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
          toast({
            title: "Payment successful",
            description: "Thank you for your purchase!",
          });
          navigate("/");
        });
      },
      onclose: function () {
        // Handle if user closes the payment modal
        toast({
          title: "Payment cancelled",
          description: "You can complete your payment later.",
        });
      },
    };

    // Initialize Flutterwave checkout
    // Note: In a production app, we'd load the Flutterwave SDK first
    if ((window as any).FlutterwaveCheckout) {
      (window as any).FlutterwaveCheckout(config);
    } else {
      toast({
        title: "Flutterwave SDK not loaded",
        description: "Please try a different payment method.",
        variant: "destructive",
      });
    }
  };

  // Stripe payment form component
  const StripePaymentForm = () => {
    const stripe = useStripe();
    const elements = useElements();
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      if (!stripe || !elements) {
        return;
      }

      setIsProcessing(true);

      const result = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + "/order-confirmation",
        },
        redirect: "if_required",
      });

      setIsProcessing(false);

      if (result.error) {
        toast({
          title: "Payment failed",
          description: result.error.message,
          variant: "destructive",
        });
      } else {
        // Payment succeeded - update order status
        try {
          // Use the order ID that was saved when the order was created
          if (clientOrderId) {
            // Update the order status to paid
            await apiRequest(
              "PATCH",
              `/api/orders/${clientOrderId}/payment-status`,
              {
                paymentStatus: "paid",
                status: "processing",
              },
            );
          } else {
            console.error("No order ID found for payment update");
          }

          // queryClient.invalidateQueries({ queryKey: ["/api/cart"] });

          // Close the Stripe form
          setShowStripeForm(false);

          // Show the order success popup
          setShowOrderSuccess(true);
        } catch (error) {
          console.error("Error updating order status:", error);
          toast({
            title: "Payment processed",
            description:
              "Your payment was successful but there was an issue updating your order. Please contact support.",
            variant: "destructive",
          });
        }
      }
    };

    return (
      <form onSubmit={handleSubmit} className="w-full mt-4">
        <PaymentElement />
        <Button
          type="submit"
          className="w-full mt-4"
          disabled={!stripe || isProcessing}
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            "Pay now"
          )}
        </Button>
      </form>
    );
  };

  // Initialize payment mutation
  const processingPaymentMutation = useMutation({
    mutationFn: async (data: {
      paymentMethod: string;
      amount: number;
      orderId: number;
    }) => {
      const res = await apiRequest("POST", "/api/payment/initialize", data);
      return res.json();
    },
    onSuccess: (paymentData) => {
      // Handle different payment methods
      if (paymentData.provider === "stripe") {
        // Handle Stripe payment
        handleStripePayment(paymentData.clientSecret);
      } else if (paymentData.provider === "paypal") {
        // Handle PayPal payment
        handlePaypalPayment(paymentData);
      } else if (paymentData.provider === "razorpay") {
        // Handle Razorpay payment
        handleRazorpayPayment(paymentData);
      } else if (paymentData.provider === "flutterwave") {
        // Handle Flutterwave payment
        handleFlutterwavePayment(paymentData);
      } else if (paymentData.provider === "cash_on_delivery") {
        // This is a fallback - normally handled in the createOrderMutation
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
        toast({
          title: "Order placed successfully",
          description: "Thank you for your purchase!",
        });
        navigate("/");
        // Show the order success popup
        setShowOrderSuccess(true);
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Payment initialization failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    // Enhanced validation for text-only fields
    if (["city", "state", "country"].includes(name)) {
      // Only allow letters, spaces, hyphens, apostrophes, and periods
      const textOnlyRegex = /^[a-zA-Z\s\-'\.]*$/;
      if (!textOnlyRegex.test(value)) {
        return; // Don't update if input contains invalid characters
      }
    }

    // Enhanced validation for postal code
    if (name === "zipCode") {
      // Allow alphanumeric characters, spaces, and hyphens (3-10 characters)
      const postalCodeRegex = /^[a-zA-Z0-9\s\-]*$/;
      if (!postalCodeRegex.test(value)) {
        return; // Don't update if input contains invalid characters
      }
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when field is edited
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handlePaymentMethodChange = (value: string) => {
    setFormData((prev) => ({ ...prev, paymentMethod: value }));
  };

  const handleSavedAddressToggle = () => {
    if (!useSavedAddress && user) {
      // If toggling to use saved address, populate with user data
      setFormData((prev) => ({
        ...prev,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        address: user.address || "",
        city: user.city || "",
        state: user.state || "",
        zipCode: user.zipCode || "",
        country: user.country || "India",
        phone: user.phone || "",
      }));
    }
    setUseSavedAddress(!useSavedAddress);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required fields
    const requiredFields = [
      "firstName",
      "lastName",
      "email",
      "address",
      "city",
      "state",
      "zipCode",
      "country",
      "phone",
    ];
    requiredFields.forEach((field) => {
      if (!formData[field as keyof typeof formData]) {
        newErrors[field] = "This field is required";
      }
    });

    // Email validation
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Enhanced validation for address fields
    if (formData.city && formData.city.length > 0) {
      if (formData.city.length < 2) {
        newErrors.city = "City must be at least 2 characters";
      } else if (formData.city.length > 50) {
        newErrors.city = "City must be less than 50 characters";
      } else if (!/^[a-zA-Z\s\-'\.]+$/.test(formData.city)) {
        newErrors.city =
          "City can only contain letters, spaces, hyphens, apostrophes, and periods";
      }
    }

    if (formData.state && formData.state.length > 0) {
      if (formData.state.length < 2) {
        newErrors.state = "State must be at least 2 characters";
      } else if (formData.state.length > 50) {
        newErrors.state = "State must be less than 50 characters";
      } else if (!/^[a-zA-Z\s\-'\.]+$/.test(formData.state)) {
        newErrors.state =
          "State can only contain letters, spaces, hyphens, apostrophes, and periods";
      }
    }

    if (formData.zipCode && formData.zipCode.length > 0) {
      if (!/^[a-zA-Z0-9\s\-]{3,10}$/.test(formData.zipCode)) {
        newErrors.zipCode =
          "Please enter a valid postal code (3-10 alphanumeric characters)";
      }
    }

    if (formData.country && formData.country.length > 0) {
      if (formData.country.length < 2) {
        newErrors.country = "Country must be at least 2 characters";
      } else if (formData.country.length > 60) {
        newErrors.country = "Country must be less than 60 characters";
      } else if (!/^[a-zA-Z\s\-'\.]+$/.test(formData.country)) {
        newErrors.country =
          "Country can only contain letters, spaces, hyphens, apostrophes, and periods";
      }
    }

    // Phone validation
    if (
      formData.phone &&
      !/^\d{10,15}$/.test(formData.phone.replace(/[^0-9]/g, ""))
    ) {
      newErrors.phone = "Please enter a valid phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: "Please fix the errors",
        description: "Some fields need your attention",
        variant: "destructive",
      });
      return;
    }

    if (!cart || cart.items.length === 0) {
      toast({
        title: "Empty cart",
        description: "Your cart is empty. Add some items before checkout.",
        variant: "destructive",
      });
      return;
    }

    // Prepare shipping address
    const shippingAddress = `${formData.firstName} ${formData.lastName}
${formData.address}
${formData.city}, ${formData.state} ${formData.zipCode}
${formData.country}
${formData.phone}
${formData.email}`;

    createOrderMutation.mutate({
      shippingAddress,
      paymentMethod: formData.paymentMethod,
      subtotal,
      discount,
      shipping,
      tax,
      total,
      couponId: appliedCoupon ? appliedCoupon.id : undefined,
    });
  };

  // Calculate totals
  // Get applied coupon from context
  const { appliedCoupon } = useCart();

  const subtotal = cart ? calculateCartTotal(cart.items) : 0;

  // Calculate discount if a coupon is applied
  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === "percentage") {
      // For percentage discounts
      discount = subtotal * (appliedCoupon.discountValue / 100);

      // If there's a maximum discount cap, ensure it doesn't exceed that
      if (
        appliedCoupon.maximumDiscount &&
        discount > appliedCoupon.maximumDiscount
      ) {
        discount = appliedCoupon.maximumDiscount;
      }
    } else {
      // For fixed amount discounts
      discount = Math.min(appliedCoupon.discountValue, subtotal); // Don't exceed subtotal
    }
  }

  const discountedSubtotal = subtotal - discount;
  const shipping = discountedSubtotal > 50 ? 0 : 5.99;
  const tax = discountedSubtotal * 0.08; // 8% tax
  const total = discountedSubtotal + shipping + tax;

  // Debug log to check values
  console.log("Checkout calculations:", {
    subtotal,
    discount,
    discountedSubtotal,
    shipping,
    tax,
    total,
    appliedCoupon,
  });

  if (cartLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <main className="flex-1 flex justify-center items-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <main className="flex-1 py-8">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-2xl font-bold mb-4">Checkout</h1>
            <p className="mb-6">
              Your cart is empty. Add some items before proceeding to checkout.
            </p>
            <Button asChild className="bg-primary hover:bg-primary-foreground">
              <a href="/products">Browse Products</a>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  // If showing Stripe form, render it in a modal-like UI
  if (showStripeForm && stripePromise && clientSecret) {
    return (
      <div className="flex flex-col min-h-screen">
        {/* Order Success Popup */}
        {showOrderSuccess && (
          <OrderSuccessPopup
            orderId={clientOrderId}
            onClose={() => setShowOrderSuccess(false)}
          />
        )}

        <main className="flex-1 py-8 bg-gray-50">
          <div className="container mx-auto px-4 max-w-2xl">
            <h1 className="text-2xl md:text-3xl font-bold mb-8 text-center">
              Complete Payment
            </h1>

            <div className="bg-white rounded-lg shadow-md p-6">
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <StripePaymentForm />
              </Elements>

              <Button
                className="mt-4 w-full bg-gray-200 hover:bg-gray-300 text-gray-800"
                onClick={() => setShowStripeForm(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Order Success Popup */}
      {showOrderSuccess && (
        <OrderSuccessPopup
          orderId={clientOrderId}
          onClose={() => setShowOrderSuccess(false)}
        />
      )}

      <main className="flex-1 py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl md:text-3xl font-bold mb-8 text-center">
            Checkout
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6">
                <form onSubmit={handleSubmit}>
                  <h2 className="text-xl font-bold mb-4">
                    Shipping Information
                  </h2>

                  {/* Saved Address Display */}
                  {user && user.address && useSavedAddress && (
                    <div className="mb-6 p-4 bg-pink-50 border border-pink-200 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-gray-900 mb-1">
                            Deliver to: {user.firstName} {user.lastName},{" "}
                            {user.zipCode}
                          </p>
                          <p className="text-sm text-gray-600">
                            {user.address}, {user.city}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleSavedAddressToggle}
                          className="text-pink-600 border-pink-300 hover:bg-pink-100"
                        >
                          CHANGE ADDRESS
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Use Saved Address Option */}
                  {user && user.address && !useSavedAddress && (
                    <div className="mb-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleSavedAddressToggle}
                        className="w-full text-pink-600 border-pink-300 hover:bg-pink-50"
                      >
                        Use Saved Address
                      </Button>
                    </div>
                  )}

                  {/* Payment Method Section - moved here after saved addresses */}
                  <Separator className="my-6" />
                  <h2 className="text-xl font-bold mb-4">Payment Method</h2>

                  {gatewaysLoading ? (
                    <div className="flex justify-center my-6">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : paymentGateways && paymentGateways.length > 0 ? (
                    <RadioGroup
                      defaultValue={formData.paymentMethod}
                      onValueChange={handlePaymentMethodChange}
                      className="mb-6"
                    >
                      {/* Display available payment gateways from the API */}
                      {paymentGateways.map((gateway) => (
                        <div
                          key={gateway.id}
                          className="flex items-center space-x-2 mb-4 border p-4 rounded-md hover:bg-gray-50 cursor-pointer"
                        >
                          <RadioGroupItem
                            value={gateway.type}
                            id={`payment-${gateway.type}`}
                          />
                          <Label
                            htmlFor={`payment-${gateway.type}`}
                            className="flex-1 cursor-pointer"
                          >
                            <div className="flex items-center">
                              {gateway.type === "stripe" && (
                                <CreditCard className="h-5 w-5 mr-2" />
                              )}
                              {gateway.type === "paypal" && (
                                <img
                                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/100px-PayPal.svg.png"
                                  alt="PayPal"
                                  className="h-6 mr-2"
                                />
                              )}
                              {gateway.type === "razorpay" && (
                                <img
                                  src="https://razorpay.com/build/browser/static/razorpay-logo.5cdb58df.svg"
                                  alt="Razorpay"
                                  className="h-6 mr-2"
                                />
                              )}
                              {gateway.type === "flutterwave" && (
                                <img
                                  src="https://flutterwave.com/images/logo/full.svg"
                                  alt="Flutterwave"
                                  className="h-6 mr-2"
                                />
                              )}
                              <span>{gateway.name}</span>
                            </div>
                          </Label>
                        </div>
                      ))}

                      {/* Always include cash on delivery as a fallback */}
                      <div className="flex items-center space-x-2 border p-4 rounded-md hover:bg-gray-50 cursor-pointer">
                        <RadioGroupItem
                          value="cash_on_delivery"
                          id="payment-cod"
                        />
                        <Label
                          htmlFor="payment-cod"
                          className="flex-1 cursor-pointer"
                        >
                          <div className="flex items-center">
                            <Truck className="h-5 w-5 mr-2" />
                            <span>Cash on Delivery</span>
                          </div>
                        </Label>
                      </div>
                    </RadioGroup>
                  ) : (
                    // Fallback if no payment gateways are configured
                    <RadioGroup
                      defaultValue={formData.paymentMethod}
                      onValueChange={handlePaymentMethodChange}
                      className="mb-6"
                    >
                      <div className="flex items-center space-x-2 mb-4 border p-4 rounded-md hover:bg-gray-50 cursor-pointer">
                        <RadioGroupItem value="credit_card" id="payment-card" />
                        <Label
                          htmlFor="payment-card"
                          className="flex-1 cursor-pointer"
                        >
                          <div className="flex items-center">
                            <CreditCard className="h-5 w-5 mr-2" />
                            <span>Credit / Debit Card</span>
                          </div>
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2 border p-4 rounded-md hover:bg-gray-50 cursor-pointer">
                        <RadioGroupItem
                          value="cash_on_delivery"
                          id="payment-cod"
                        />
                        <Label
                          htmlFor="payment-cod"
                          className="flex-1 cursor-pointer"
                        >
                          <div className="flex items-center">
                            <Truck className="h-5 w-5 mr-2" />
                            <span>Cash on Delivery</span>
                          </div>
                        </Label>
                      </div>
                    </RadioGroup>
                  )}

                  <div className="flex items-center mb-6">
                    <ShieldCheck className="h-5 w-5 text-primary-foreground mr-2" />
                    <span className="text-sm text-gray-600">
                      Your payment information is securely processed
                    </span>
                  </div>

                  {/* Show form fields only when not using saved address or no saved address */}
                  {(!useSavedAddress || !user?.address) && (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div>
                          <Label htmlFor="firstName">First Name</Label>
                          <Input
                            id="firstName"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className={errors.firstName ? "border-red-500" : ""}
                          />
                          {errors.firstName && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.firstName}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="lastName">Last Name</Label>
                          <Input
                            id="lastName"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className={errors.lastName ? "border-red-500" : ""}
                          />
                          {errors.lastName && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.lastName}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mb-4">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className={errors.email ? "border-red-500" : ""}
                        />
                        {errors.email && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <div className="mb-4">
                        <Label htmlFor="address">Street Address</Label>
                        <Textarea
                          id="address"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          className={errors.address ? "border-red-500" : ""}
                        />
                        {errors.address && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.address}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div>
                          <Label htmlFor="city">City</Label>
                          <Input
                            id="city"
                            name="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            className={errors.city ? "border-red-500" : ""}
                          />
                          {errors.city && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.city}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="state">State/Province</Label>
                          <Input
                            id="state"
                            name="state"
                            value={formData.state}
                            onChange={handleInputChange}
                            className={errors.state ? "border-red-500" : ""}
                          />
                          {errors.state && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.state}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="zipCode">Postal Code</Label>
                          <Input
                            id="zipCode"
                            name="zipCode"
                            value={formData.zipCode}
                            onChange={handleInputChange}
                            className={errors.zipCode ? "border-red-500" : ""}
                          />
                          {errors.zipCode && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.zipCode}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div>
                          <Label htmlFor="country">Country</Label>
                          <Input
                            id="country"
                            name="country"
                            value={formData.country}
                            onChange={handleInputChange}
                            className={errors.country ? "border-red-500" : ""}
                          />
                          {errors.country && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.country}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className={errors.phone ? "border-red-500" : ""}
                          />
                          {errors.phone && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-primary"
                    disabled={createOrderMutation.isPending}
                  >
                    {createOrderMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      `Complete Order • ${formatPrice(total)}`
                    )}
                  </Button>
                </form>
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
                <h2 className="text-xl font-bold mb-4">Order Summary</h2>

                <div className="divide-y">
                  {cart.items.map((item) => (
                    <div key={item.id} className="py-3 flex justify-between">
                      <div className="flex items-center">
                        <span className="font-medium mr-2">
                          {item.quantity}x
                        </span>
                        <span className="truncate max-w-[180px]">
                          {item.product.name}
                        </span>
                      </div>
                      <span className="font-medium">
                        {formatPrice(item.product.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      Subtotal ({cart.items.length} item
                      {cart.items.length !== 1 ? "s" : ""})
                    </span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>

                  {discount > 0 && appliedCoupon && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({appliedCoupon.code})</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span>
                      {shipping === 0 ? "Free" : formatPrice(shipping)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax</span>
                    <span>{formatPrice(tax)}</span>
                  </div>

                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-right">{formatPrice(total)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 bg-gray-50 p-4 rounded-md">
                  <div className="flex items-center mb-2">
                    <Truck className="h-4 w-4 text-green-600 mr-2" />
                    <span className="text-sm">
                      {discountedSubtotal > 50 ? (
                        <span className="text-green-600 font-medium">
                          Free shipping
                        </span>
                      ) : (
                        <span>Free shipping on orders over ₹50</span>
                      )}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Estimated delivery: 3-5 business days
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CheckoutPage;
