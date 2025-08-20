"use client";

import { useState } from "react";
import Tesseract from "tesseract.js";
import { useDropzone } from "react-dropzone";
import { toast } from "react-hot-toast";

export default function OCRUploader({ user }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [results, setResults] = useState(null);

  const onDrop = (acceptedFiles) => {
    const selectedFile = acceptedFiles[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResults(null); // Reset previous results
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });

  const processOCR = async () => {
    if (!file || !user?.id) return toast.error("Please log in and select a file.");
    setLoading(true);

    try {
      // 1️⃣ Run OCR in client
      const { data: { text } } = await Tesseract.recognize(file, "eng");

      // 2️⃣ Get user location
      const position = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject)
      );
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      // 3️⃣ Send FormData to backend
      const formData = new FormData();
      formData.append("file", file);
      formData.append("userId", user.id);
      formData.append("lat", lat);
      formData.append("lng", lng);
      formData.append("text", text);

      const API_URL = process.env.NEXT_PUBLIC_BASE_URL;
      const res = await fetch(`${API_URL}/api/analyze`, { method: "POST", body: formData });
      const result = await res.json();

      if (res.ok) {
        toast.success("✅ Image uploaded & analyzed successfully!");
        setResults(result.aiResults);
      } else {
        toast.error(result.error || "Upload failed");
      }
    } catch (err) {
      toast.error("❌ OCR upload error");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white/20 backdrop-blur-md rounded-3xl shadow-lg border-2 border-dashed border-white/30">
      {/* File Upload / Drag & Drop */}
      <div
        {...getRootProps()}
        className={`cursor-pointer p-6 rounded-2xl border-2 transition ${isDragActive ? "border-blue-400 bg-white/30" : "border-white/40 bg-white/10"
          } flex flex-col items-center justify-center gap-3`}
      >
        <input {...getInputProps()} />
        {preview ? (
          <img src={preview} alt="preview" className="max-h-48 rounded-lg object-contain" />
        ) : (
          <div className="flex flex-col items-center gap-2">
            <svg
              className="w-12 h-12 text-white/70"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 12v8m0-8l-4 4m4-4l4 4"
              />
            </svg>
            <p className="text-white/80 text-lg font-medium">
              Drag & drop an image or click to select
            </p>
            <p className="text-white/50 text-sm">Supported formats: JPG, PNG, GIF</p>
          </div>
        )}
      </div>

      {/* Upload & Analyze Button */}
      <button
        onClick={processOCR}
        disabled={loading || !file}
        className="mt-5 w-full py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed flex justify-center items-center gap-2"
      >
        {loading && (
          <svg
            className="animate-spin w-5 h-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
          </svg>
        )}
        {loading ? "Processing..." : "Upload & Analyze"}
      </button>

      {/* Results Display */}
      {results && (
        <div className="mt-6 bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/30 text-white">
          <h2 className="text-lg font-semibold mb-2">Analysis Results</h2>

          {results.objects && results.objects.length > 0 && (
            <div className="mb-2">
              <h3 className="font-medium">Detected Objects:</h3>
              <ul className="list-disc list-inside">
                {results.objects.map((obj, i) => (
                  <li key={i}>{obj}</li>
                ))}
              </ul>
            </div>
          )}

          {results.text && results.text.length > 0 && (
            <div className="mb-2">
              <h3 className="font-medium">OCR Text:</h3>
              <div className="max-h-40 overflow-y-auto p-2 bg-white/20 rounded-md text-sm">
                {results.text.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>
          )}

          <p><span className="font-medium">Category:</span> {results.category}</p>
          <p><span className="font-medium">Quality Score:</span> {results.quality_score}</p>
        </div>
      )}
    </div>
  );
}
