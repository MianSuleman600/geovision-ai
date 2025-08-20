// app/dashboard/page.js
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabaseServer";
import UploadHistory from "@/components/UploadHistory";
import OCRReader from "@/components/OCRReader";

export default async function Dashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="min-h-screen relative">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>

      <main className="relative flex-1 p-6 max-w-5xl mx-auto w-full">
        {/* Welcome Banner */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white drop-shadow-lg">
            Welcome, {user.email}
          </h1>
          <p className="text-white/80 mt-2">
            Upload images, track your history, and get insights with AI + GeoVision.
          </p>
        </div>

        

        {/* OCR Section */}
        <section className="mb-8 bg-white/20 backdrop-blur-md border border-white/30 rounded-3xl shadow-lg p-6 transition hover:scale-105">
          <h2 className="text-2xl font-semibold mb-4 text-white">Upload an Image</h2>
          <OCRReader user={user} />
        </section>

        {/* History Section */}
        <section className="bg-white/20 backdrop-blur-md border border-white/30 rounded-3xl shadow-lg p-6 transition hover:scale-105">
          <h2 className="text-2xl font-semibold mb-4 text-white">Your Uploads</h2>
          <UploadHistory user={user} />
        </section>
      </main>
    </div>
  );
}
