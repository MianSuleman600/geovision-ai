"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SettingsPage() {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState({ username: "", bio: "", location: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        router.push("/login");
      } else {
        setForm({
          username: session.user.user_metadata?.username || "",
          bio: session.user.user_metadata?.bio || "",
          location: session.user.user_metadata?.location || "",
        });
        setLoading(false);
      }
    };
    fetchUser();
  }, [supabase, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { error } = await supabase.auth.updateUser({
      data: {
        username: form.username,
        bio: form.bio,
        location: form.location,
      },
    });

    if (error) {
      console.error("Update failed:", error.message);
    } else {
      router.push("/profile"); // Redirect back to profile
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-white text-lg animate-pulse">Loading settings...</p>
      </div>
    );

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center bg-[url('/images/login-bg.jpg')] bg-cover bg-center">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-50"></div>

      {/* Settings Card */}
      <div className="relative w-full max-w-md p-8 rounded-3xl backdrop-blur-md bg-white/10 border border-white/20 shadow-lg text-white">
        <h2 className="text-3xl font-bold mb-6 text-center">Edit Profile</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="bg-white/20 placeholder-white/70 text-white focus:bg-white/30 focus:ring-2 focus:ring-blue-400 transition"
          />
          <Input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="bg-white/20 placeholder-white/70 text-white focus:bg-white/30 focus:ring-2 focus:ring-blue-400 transition"
          />
          <textarea
            placeholder="Bio"
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full p-4 rounded-xl bg-white/20 placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/30 transition"
          />
          <Button
            type="submit"
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition"
          >
            Save Changes
          </Button>
        </form>
      </div>
    </div>
  );
}
