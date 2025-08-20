// D:\MERN\ContentPilot\geovision-ai\src\app\api\analyze\route.js
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabaseServer";

/**
 * Retry helper with exponential backoff
 */
async function callWithRetry(fn, retries = 3, delay = 10000) {
  try {
    const response = await fn();
    if (response.status === 504 || response.status === 404) {
      throw new Error(`Transient error: ${response.status}`);
    }
    return response;
  } catch (error) {
    if (retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export async function POST(req) {
  try {
    // 1️⃣ Parse FormData
    const formData = await req.formData();
    const file = formData.get("file");
    const userId = formData.get("userId");
    const lat = formData.get("lat") || null;
    const lng = formData.get("lng") || null;
    const clientText = formData.get("text");

    if (!file || !userId) {
      return NextResponse.json({ error: "Missing file or userId" }, { status: 400 });
    }

    const supabase = await createClient();

    // 2️⃣ Fetch or create user subscription
    let { data: user, error: userError } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (userError || !user) {
      // Try to create default Free subscription
      const { data: newUser, error: insertError } = await supabase
        .from("subscriptions")
        .insert({ user_id: userId, plan: "Free", credits: 0 })
        .select()
        .single();

      if (insertError || !newUser) {
        // Fallback in-memory Free plan if DB insert fails
        user = { user_id: userId, plan: "Free", credits: 0 };
      } else {
        user = newUser;
      }
    }

    // 3️⃣ Free plan daily limit
    if (user.plan === "Free") {
      const { count } = await supabase
        .from("uploads")
        .select("*", { count: "exact" })
        .eq("user_id", userId)
        .gte("created_at", new Date().toISOString().split("T")[0]);

      if (count >= 3) {
        return NextResponse.json({ error: "Free limit reached! Upgrade to Pro." }, { status: 403 });
      }
    }

    // 4️⃣ Pay-per-use credits check
    if (user.plan === "PayPerUse" && user.credits <= 0) {
      return NextResponse.json({ error: "No credits left, buy more." }, { status: 403 });
    }

    const hfKey = process.env.HF_KEY;
    if (!hfKey) {
      return NextResponse.json({ error: "HF_KEY is missing" }, { status: 500 });
    }

    // 5️⃣ Upload file to Supabase Storage
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const { error: storageError } = await supabase.storage
      .from("uploads")
      .upload(fileName, file, { cacheControl: "3600", upsert: false });
    if (storageError) throw new Error(storageError.message);

    const { data: { publicUrl: imageUrl } } = supabase.storage.from("uploads").getPublicUrl(fileName);

    // 6️⃣ Object Detection via Hugging Face
    let odData = [];
    try {
      const odResponse = await callWithRetry(() =>
        fetch("https://api-inference.huggingface.co/models/facebook/detr-resnet-50", {
          method: "POST",
          headers: { Authorization: `Bearer ${hfKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ inputs: imageUrl }),
        })
      );
      odData = odResponse.ok ? await odResponse.json() : [];
    } catch (err) {
      odData = [];
    }
    const objects = Array.isArray(odData) ? odData.map((item) => item.label) : [];

    // 7️⃣ Clean OCR text
    const text = clientText
      ? clientText.split("\n").map((line) => line.trim()).filter(Boolean)
      : [];

    // 8️⃣ Save upload record in DB
    const { data: uploadData, error: dbError } = await supabase
      .from("uploads")
      .insert({ user_id: userId, image_url: imageUrl, lat, lng })
      .select()
      .single();
    if (dbError) throw new Error(dbError.message);

    // 9️⃣ Save AI results in DB
    const qualityScore = objects.length + text.length;
    const category = objects[0] || "unknown";

    const { data: aiData, error: aiError } = await supabase
      .from("ai_results")
      .insert({
        upload_id: uploadData.id,
        objects,
        text,
        quality_score: qualityScore,
        category,
      })
      .select()
      .single();
    if (aiError) throw new Error(aiError.message);

    // 🔟 Deduct credit for Pay-per-use user
    if (user.plan === "PayPerUse") {
      await supabase
        .from("subscriptions")
        .update({ credits: user.credits - 1 })
        .eq("user_id", userId);
    }

    return NextResponse.json({
      message: "Image uploaded & analyzed successfully",
      upload: uploadData,
      aiResults: aiData,
    });

  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Server error" },
      { status: 500 }
    );
  }
}
