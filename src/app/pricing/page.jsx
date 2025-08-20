"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { getStripe } from "@/lib/stripeClient";
import { createClient } from "@/lib/supabaseClient";

const supabase = createClient();

const plans = [
  {
    name: "Free",
    price: "$0",
    features: ["Basic access", "Community support"],
    image: "/1.jpeg",
  },
  {
    name: "Pro",
    price: "$9.99/mo",
    features: ["Everything in Free", "Advanced tools", "Priority support"],
    image: "/2.jpeg",
  },
  {
    name: "Enterprise",
    price: "$30.00/mo",
    features: ["Everything in Pro", "Dedicated support", "Custom features"],
    image: "/3.jpeg",
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function PricingPage() {
  const [subscribedPlan, setSubscribedPlan] = useState(null);
  const [userId, setUserId] = useState(null);

  // Fetch current logged-in user
  useEffect(() => {
    const getUser = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) {
        console.error("Error fetching user:", error);
        return;
      }
      if (user) {
        setUserId(user.id);

        // Optional: fetch user's current subscription from your DB
        const { data: subs } = await supabase
          .from("user")
          .select("subscription_status, role")
          .eq("id", user.id)
          .single();

        if (subs?.subscription_status === "active") {
          setSubscribedPlan(subs.role.charAt(0).toUpperCase() + subs.role.slice(1));
        }
      }
    };
    getUser();
  }, []);

  const handleCheckout = async (plan) => {
    if (!userId) {
      alert("Please login first!");
      return;
    }

    if (plan.name === "Free") {
      alert("Free plan selected!");
      setSubscribedPlan("Free");
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/create-checkout-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan.name, userId }),
      });

      if (!res.ok) throw new Error("Failed to create checkout session");

      const data = await res.json();
      const stripe = await getStripe();
      const { error } = await stripe.redirectToCheckout({ sessionId: data.id });

      if (error) {
        console.error("Stripe checkout error:", error);
      } else {
        setSubscribedPlan(plan.name);
      }
    } catch (err) {
      console.error("Checkout failed:", err);
      alert("Payment failed. Please try again.");
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h2 className="text-4xl font-bold text-center mb-12 text-white">
        Pricing Plans
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan, i) => (
          <motion.div
            key={i}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: i * 0.2 }}
          >
            <Card className="shadow-xl border-none rounded-3xl overflow-hidden transform transition duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-300/30 bg-gradient-to-tr from-white/80 to-blue-50 backdrop-blur-md">
              {plan.image && (
                <div className="w-full overflow-hidden rounded-t-3xl">
                  <img
                    src={plan.image}
                    alt={plan.name}
                    className="w-full h-48 object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              )}

              <CardContent className="flex flex-col items-center gap-4 text-center">
                {plan.name === "Free" && (
                  <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                )}

                <h3 className="text-2xl font-semibold text-gray-900">{plan.name}</h3>
                <p className="text-4xl font-bold text-blue-700">{plan.price}</p>

                <ul className="text-gray-700 space-y-2 text-left w-full max-w-xs mx-auto">
                  {plan.features.map((f, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="text-blue-500 font-bold">✔</span> {f}
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => handleCheckout(plan)}
                  disabled={subscribedPlan === plan.name}
                  className={`w-full mt-4 text-white font-semibold shadow-lg 
                    ${subscribedPlan === plan.name
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600"}`}
                >
                  {subscribedPlan === plan.name ? "Subscribed" : `Choose ${plan.name}`}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
