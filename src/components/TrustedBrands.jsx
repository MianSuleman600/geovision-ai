"use client";

import { motion } from "framer-motion";

const brands = [
  "/brands/OpenAi.png",
  "/brands/Esri.png",
  "/brands/halal.png",
  "/brands/map.png",
  "/brands/Mapbox.png",
  "/brands/Planet Labs.png",
];

export default function TrustedBrands() {
  return (
    <div className="w-full py-16 bg-gradient-to-r from-gray-50 to-gray-100 overflow-hidden relative">
      {/* Section Heading */}
      <motion.h3
        className="text-center text-gray-700 text-lg md:text-xl font-semibold uppercase mb-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        Trusted by some of the world's most innovative brands
      </motion.h3>

      {/* Carousel */}
      <motion.div
        className="flex gap-12 w-max mx-auto"
        animate={{ x: ["0%", "-100%"] }}
        transition={{
          x: { repeat: Infinity, repeatType: "loop", duration: 20, ease: "linear" },
        }}
        whileHover={{ scale: 1.02 }}
      >
        {brands.concat(brands).map((logo, idx) => (
          <motion.div
            key={idx}
            className="flex-shrink-0 w-20 md:w-32 lg:w-20 p-2 hover:scale-105 hover:shadow-lg transition-transform duration-300"
          >
            <img
              src={logo}
              alt={`brand-${idx}`}
              className="w-full object-contain"
            />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
