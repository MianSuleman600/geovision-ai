"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabaseClient";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false); // ✅ prevent SSR mismatch
  const supabase = createClient();

  useEffect(() => {
    setIsMounted(true);

    // Get current logged-in user
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user ?? null));

    // Listen for auth changes
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    }) || {};

    // Cleanup safely
    return () => subscription?.unsubscribe?.();
  }, [supabase]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) toast.error(error.message);
    else {
      toast.success("Logged out successfully!");
      setUser(null);
    }
  };

  const dropdownVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.2, ease: "easeIn" } },
  };

  if (!isMounted) return null; // prevent hydration mismatch

  return (
    <nav className="bg-gray-900 text-white px-6 py-3 flex justify-between items-center">
      {/* Logo */}
      <Link href="/" className="font-bold text-xl ml-20 tracking-wide">
        GeoVision AI
      </Link>

      {/* Links */}
      <div className="flex items-center gap-6">
        {user && (
          <Link href="/dashboard" className="hover:text-gray-300 transition">
            Dashboard
          </Link>
        )}
        <Link href="/pricing" className="hover:text-gray-300 transition">
          Pricing
        </Link>

        {user ? (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 bg-gray-800 px-3 py-2 rounded-md hover:bg-gray-700 transition"
            >
              <span className="text-sm">{user.email}</span>
              <svg
                className={`w-4 h-4 transition-transform duration-300 ${menuOpen ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  className="absolute right-0 mt-2 w-48 bg-white text-black z-50 rounded shadow-lg overflow-hidden"
                  variants={dropdownVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <Link
                    href="/profile"
                    className="block px-4 py-2 hover:bg-gray-100"
                    onClick={() => setMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link
                    href="/settings"
                    className="block px-4 py-2 hover:bg-gray-100"
                    onClick={() => setMenuOpen(false)}
                  >
                    Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:underline">
              Login
            </Link>
            <Link
              href="/register"
              className="bg-purple-600 px-4 py-2 rounded hover:bg-purple-700 transition"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
