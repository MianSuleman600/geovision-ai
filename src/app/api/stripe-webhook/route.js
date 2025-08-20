import Stripe from "stripe";
import { createClient } from "@/lib/supabaseClient";
import { Readable } from "stream";

// Disable default body parser for Stripe webhook verification
export const config = {
  api: {
    bodyParser: false,
  },
};

// Helper: convert stream to buffer
async function streamToBuffer(readable) {
  const chunks = [];
  for await (const chunk of readable) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2022-11-15",
});

export async function POST(req) {
  const supabase = createClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  // Get raw body
  const buf = await streamToBuffer(req.body);
  const sig = req.headers.get("stripe-signature");

  let event;
  try {
    event = stripe.webhooks.constructEvent(buf.toString(), sig, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = await stripe.checkout.sessions.retrieve(event.data.object.id, {
          expand: ["line_items"],
        });

        const userId = session.client_reference_id;
        const plan = session.metadata?.plan || "pro";
        const stripeSubscriptionId = session.subscription;
        const stripePriceId = session.line_items?.data[0]?.price?.id || null;

        // Insert subscription record
        await supabase.from("subscription").insert({
          user_id: userId,
          stripe_price_id: stripePriceId,
          stripe_subscription_id: stripeSubscriptionId,
          status: "active",
        });

        // Update user subscription status
        await supabase
          .from("user")
          .update({ subscription_status: "active", role: plan.toLowerCase() })
          .eq("id", userId);

        console.log("User subscription activated:", userId, "Plan:", plan);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object;

        await supabase
          .from("subscription")
          .update({ status: "canceled" })
          .eq("stripe_subscription_id", subscription.id);

        await supabase
          .from("user")
          .update({ subscription_status: "inactive", role: "free" })
          .eq("id", subscription.metadata?.user_id || null);

        console.log("Subscription canceled:", subscription.id);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return new Response("Webhook received", { status: 200 });
  } catch (err) {
    console.error("Error processing webhook:", err);
    return new Response("Internal Server Error", { status: 500 });
  }
}
