// components/ui/AvatarWithUpload.jsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload } from "lucide-react";

export default function AvatarWithUpload({ src, alt = "Avatar", onUpload }) {
  const [preview, setPreview] = useState(src || null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      if (onUpload) onUpload(file);
    }
  };

  return (
    <div className="relative w-24 h-24">
      <Image
        src={preview || "/default-avatar.png"}
        alt={alt}
        width={96}
        height={96}
        className="rounded-full border object-cover"
      />
      <label className="absolute bottom-0 right-0 bg-white p-1 rounded-full cursor-pointer shadow">
        <Upload size={18} />
        <input
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
        />
      </label>
    </div>
  );
}
