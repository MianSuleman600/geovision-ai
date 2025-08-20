// src/app/page.js
import HeroSection from "@/components/HeroSection";
import TrustedBrands from "@/components/TrustedBrands";

export const metadata = {
  title: "GeoVision AI - Login or Signup",
  description: "AI-powered image analysis platform. Login to get started.",
};

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen  ">
      <HeroSection />
      <TrustedBrands/>
    </main>
  );
}
