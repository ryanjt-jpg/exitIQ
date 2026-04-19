import express from "express";
import Stripe from "stripe";
import { billingEnabled, env } from "../config.js";
import { requireAuth } from "../middleware/auth.js";
import { supabaseAdmin } from "../lib/supabase.js";

const router = express.Router();

function getStripe() {
  if (!billingEnabled) return null;
  return new Stripe(env.STRIPE_SECRET_KEY);
}

router.post("/checkout", requireAuth, async (req, res) => {
  const stripe = getStripe();
  if (!stripe) {
    return res.status(503).json({ error: "Billing is not configured" });
  }

  const plan = String(req.body?.plan || "starter");
  const priceId = plan === "growth" ? env.STRIPE_GROWTH_PRICE_ID : env.STRIPE_STARTER_PRICE_ID;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${env.FRONTEND_URL}/settings?checkout=success`,
    cancel_url: `${env.FRONTEND_URL}/settings?checkout=cancel`,
    customer: req.org.stripe_id || undefined,
    customer_email: req.user.email || undefined,
    metadata: {
      orgId: req.org.id,
      plan
    }
  });

  return res.json({ url: session.url });
});

router.post("/webhook", async (req, res) => {
  const stripe = getStripe();
  if (!stripe) {
    return res.status(503).json({ error: "Billing is not configured" });
  }

  const sig = req.headers["stripe-signature"];
  if (typeof sig !== "string") {
    return res.status(400).send("Missing stripe-signature header");
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.created"
  ) {
    const object = event.data.object;
    const orgId = object.metadata?.orgId;
    const plan = object.metadata?.plan || "starter";

    if (orgId) {
      await supabaseAdmin
        .from("organizations")
        .update({
          plan,
          stripe_id: object.customer || null
        })
        .eq("id", orgId);
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const object = event.data.object;
    const customerId = object.customer;

    await supabaseAdmin
      .from("organizations")
      .update({ plan: "free" })
      .eq("stripe_id", customerId);
  }

  return res.json({ received: true });
});

export default router;
