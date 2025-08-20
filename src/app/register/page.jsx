"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "", confirm: "" });
  const [isPending, startTransition] = useTransition();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!form.email || !form.password || !form.confirm) {
      toast.error("All fields are required.");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      toast.error("Enter a valid email address.");
      return false;
    }

    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return false;
    }

    if (form.password !== form.confirm) {
      toast.error("Passwords do not match.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const formData = { email: form.email, password: form.password };

    startTransition(async () => {
      try {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Signup failed");

        toast.success("✅ Registration successful! Redirecting to login...");
        setTimeout(() => router.push("/login"), 2000);
      } catch (err) {
        toast.error(err.message || "Signup failed. Try again.");
      }
    });
  };

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center bg-[url('/images/login-bg.jpg')] bg-cover bg-center">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-50"></div>

      <div className="relative w-full max-w-md p-8 rounded-3xl backdrop-blur-md bg-white/10 border border-white/20 shadow-lg">
        <h2 className="text-3xl font-bold mb-8 text-center text-white">
          Create Account
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            disabled={isPending}
            className="w-full p-4 rounded-xl bg-white/20 placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/30 transition"
          />

          {/* Password */}
          <input
            type="password"
            name="password"
            placeholder="Password (min 6 chars)"
            value={form.password}
            onChange={handleChange}
            disabled={isPending}
            className="w-full p-4 rounded-xl bg-white/20 placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/30 transition"
          />

          {/* Confirm Password */}
          <input
            type="password"
            name="confirm"
            placeholder="Confirm Password"
            value={form.confirm}
            onChange={handleChange}
            disabled={isPending}
            className="w-full p-4 rounded-xl bg-white/20 placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/30 transition"
          />

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className={`w-full py-4 rounded-xl text-white font-semibold transition
              ${isPending ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
          >
            {isPending ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="text-sm text-white/70 mt-6 text-center">
          Already have an account?{" "}
          <a href="/login" className="text-blue-400 hover:underline font-medium">
            Login
          </a>
        </p>
      </div>
    </div>
  );
}
