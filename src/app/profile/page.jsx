"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabaseClient";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  const router = useRouter();
  const supabase = createClient();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true); // Prevent hydration errors

    // Fetch current session
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        router.push("/login");
      } else {
        setUser(session.user);
      }
      setLoading(false);
    };

    fetchUser();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setUser(null);
        router.push("/login");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription?.unsubscribe?.();
  }, [supabase, router]);

  if (!isMounted || loading)
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <p className="text-white text-lg animate-pulse">Loading profile...</p>
      </div>
    );

  if (!user) return null;

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center  ">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-60"></div>

      {/* Profile Card */}
      <div className="relative w-full max-w-md p-8 rounded-3xl backdrop-blur-md bg-white/10 border border-white/20 shadow-xl text-white">
       


        {/* User Info */}
        <div className="flex flex-col items-center mt-20 space-y-2 text-center">
          <h2 className="text-2xl font-bold">{user.email}</h2>
          <p className="text-white/70">{user.user_metadata?.bio || "No bio available"}</p>
          <Button
            onClick={() => router.push("/settings")}
            className="bg-amber-500 hover:bg-amber-600 text-white w-full mt-4"
          >
            Edit Profile
          </Button>
        </div>
      </div>
    </div>
  );
}
