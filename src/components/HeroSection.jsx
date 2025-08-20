"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, Html } from "@react-three/drei";
import { Suspense, useEffect, useState } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabaseClient";

// Globe Component
function Globe() {
  const earthTexture = new THREE.TextureLoader().load("/textures/earth.jpg");
  const bumpMap = new THREE.TextureLoader().load("/textures/earthbump.jpg");
  const specMap = new THREE.TextureLoader().load("/textures/specEarth.jpg");

  return (
    <mesh>
      <sphereGeometry args={[2, 64, 64]} />
      <meshPhongMaterial
        map={earthTexture}
        bumpMap={bumpMap}
        bumpScale={0.05}
        specularMap={specMap}
        specular={new THREE.Color("grey")}
      />
    </mesh>
  );
}

// Marker Component
function Marker({ position }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.05, 16, 16]} />
      <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={2.5} />
    </mesh>
  );
}

// Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.3 } },
};
const childVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } },
};

export default function HeroSection() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const supabase = createClient();

  // Check login status on mount
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user || null);
      // Optionally redirect immediately if logged in
      // if (user) router.push("/dashboard");
    });
  }, [supabase, router]);

  const handleGetStarted = async () => {
    // Check login state before redirect
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (currentUser) {
      router.push("/dashboard"); // logged in → dashboard
    } else {
      router.push("/login"); // not logged in → login
    }
  };

  return (
    <div className="h-screen w-full flex bg-[#0B0F19]">

      {/* Left Column - Animated */}
      <motion.div
        className="flex flex-col justify-center px-12 lg:px-24 w-1/2"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h1
          className="lg:text-5xl md:text-4xl text-3xl font-extrabold text-white leading-tight mb-6"
          variants={childVariants}
        >
          See the World Smarter <br /> with AI-Powered Vision
        </motion.h1>

        <motion.p
          className="text-lg text-slate-300 mb-8 max-w-md"
          variants={childVariants}
        >
          Upload. Detect. Locate. Rank. Turn images into insights with AI + geospatial intelligence.
        </motion.p>

        <motion.div className="flex gap-4" variants={childVariants}>
          <button
            onClick={handleGetStarted}
            className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-violet-600 text-white font-semibold shadow-lg transition duration-300"
          >
            Get Started Free
          </button>
          <button className="px-6 py-3 rounded-2xl border border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black font-semibold transition duration-300">
            See How It Works
          </button>
        </motion.div>
      </motion.div>

      {/* Right Column - 3D Globe */}
      <div className="w-1/2 flex items-center justify-center">
        <Canvas camera={{ position: [0, 0, 6] }} shadows>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 5, 5]} intensity={1} />
          <Suspense fallback={<Html><span className="text-white">Loading Globe...</span></Html>}>
            <Globe />
            <Marker position={[1.5, 0.8, 1.5]} />
            <Marker position={[-1.8, -0.5, -1.2]} />
            <Marker position={[0.5, -1.2, 1.8]} />
          </Suspense>
          <Stars radius={50} depth={50} count={5000} factor={4} fade />
          <OrbitControls
            enableZoom
            autoRotate
            autoRotateSpeed={0.6}
            minDistance={2}
            maxDistance={10}
          />
        </Canvas>
      </div>
    </div>
  );
}
