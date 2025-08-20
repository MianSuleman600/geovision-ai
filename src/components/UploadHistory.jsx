"use client";

import { useEffect, useState, useMemo } from "react";
import { createClient } from "@/lib/supabaseClient";

export default function UploadHistory({ user }) {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    if (user) fetchUploads();
    else setUploads([]);
  }, [user]);

  async function fetchUploads() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("uploads")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(8);

      if (error) throw error;
      setUploads(data);
    } catch (err) {
      console.error("Error fetching uploads:", err.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchResult(uploadId) {
    try {
      const { data, error } = await supabase
        .from("ai_results")
        .select("*")
        .eq("upload_id", uploadId)
        .single();

      if (error) throw error;
      setSelectedResult(data);
    } catch (err) {
      console.error("Error fetching AI result:", err.message);
    }
  }

  if (!user) {
    return <p className="text-gray-500">Please log in to see your uploads.</p>;
  }

  return (
    <div className="p-6">
      {/* Selected Result */}
      {selectedResult && (
        <div className="mb-6 bg-white/20 backdrop-blur-md p-4 rounded-xl border border-white/30 text-white relative transition-opacity duration-300">
          {/* Cross icon button */}
          <button
            onClick={() => setSelectedResult(null)}
            className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center bg-red-500 hover:bg-red-600 rounded-full text-white font-bold text-lg"
          >
            &times;
          </button>

          <h2 className="text-lg font-semibold mb-2">Analysis Results</h2>

          {selectedResult.objects?.length > 0 && (
            <div className="mb-2">
              <h3 className="font-medium">Detected Objects:</h3>
              <ul className="list-disc list-inside">
                {selectedResult.objects.map((obj, i) => (
                  <li key={i}>{obj}</li>
                ))}
              </ul>
            </div>
          )}

          {selectedResult.text?.length > 0 && (
            <div className="mb-2">
              <h3 className="font-medium">OCR Text:</h3>
              <div className="max-h-40 overflow-y-auto p-2 bg-white/20 rounded-md text-sm">
                {selectedResult.text.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>
          )}

          <p>
            <span className="font-medium">Category:</span> {selectedResult.category}
          </p>
          <p>
            <span className="font-medium">Quality Score:</span> {selectedResult.quality_score}
          </p>
        </div>
      )}

      {/* Upload Grid */}
      {loading ? (
        <p className="text-gray-500">Loading uploads...</p>
      ) : uploads.length === 0 ? (
        <p className="text-gray-500">No uploads yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {uploads.map((upload) => (
            <div
              key={upload.id}
              className="border rounded-md shadow-sm bg-white overflow-hidden cursor-pointer hover:shadow-lg transition"
              onClick={() => fetchResult(upload.id)}
            >
              <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                <img
                  src={upload.image_url}
                  alt="upload"
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="p-3">
                <p className="text-sm text-gray-400">
                  {new Date(upload.created_at).toLocaleString()}
                </p>
                {upload.lat && upload.lng && (
                  <p className="text-xs text-gray-400">
                    Location: {upload.lat.toFixed(4)}, {upload.lng.toFixed(4)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
