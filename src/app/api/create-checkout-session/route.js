import Stripe from "stripe";
import { createClient } from "@/lib/supabaseClient";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(req) {
  // CORS headers (for development, remove or restrict in production)
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  try {
    const { plan, userId } = await req.json();

    if (!userId) {
      return new Response(JSON.stringify({ error: "User ID missing" }), { status: 400, headers });
    }

    let priceId;
    switch (plan) {
      case "Pro":
        priceId = process.env.STRIPE_PRO_PRICE_ID;
        break;
      case "Enterprise":
        priceId = process.env.STRIPE_ENTERPRISE_PRICE_ID;
        break;
      default:
        return new Response(JSON.stringify({ error: "Invalid plan" }), { status: 400, headers });
    }

    console.log("Creating Stripe checkout session for user:", userId, "plan:", plan);

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/pricing?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/pricing?canceled=true`,
      client_reference_id: userId,
      metadata: { plan },
    });

    console.log("Stripe session created:", session.id);

    return new Response(JSON.stringify({ id: session.id }), { status: 200, headers });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
  }
}
