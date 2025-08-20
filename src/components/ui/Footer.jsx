"use client";

import { FaFacebookF, FaTwitter, FaLinkedinIn, FaInstagram } from "react-icons/fa";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 mt-10 text-white ">
      <div className="container mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* About / Logo */}
        <div className="flex flex-col space-y-4">
          <h2 className="text-2xl font-bold">GeoVision AI</h2>
          <p className="text-gray-400">
            Turn images into insights with AI + geospatial intelligence. Upload, detect, locate, and rank smarter.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col space-y-2">
          <h3 className="text-xl font-semibold">Quick Links</h3>
          <Link href="/" className="hover:text-gray-300 transition">Home</Link>
          <Link href="/pricing" className="hover:text-gray-300 transition">Pricing</Link>
          <Link href="/dashboard" className="hover:text-gray-300 transition">Dashboard</Link>
          <Link href="/contact" className="hover:text-gray-300 transition">Contact</Link>
        </div>

        {/* Social Media */}
        <div className="flex flex-col space-y-4">
          <h3 className="text-xl font-semibold">Follow Us</h3>
          <div className="flex space-x-4">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="p-3 bg-blue-600 rounded-full hover:bg-blue-700 transition">
              <FaFacebookF />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-3 bg-blue-400 rounded-full hover:bg-blue-500 transition">
              <FaTwitter />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="p-3 bg-blue-700 rounded-full hover:bg-blue-800 transition">
              <FaLinkedinIn />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="p-3 bg-pink-500 rounded-full hover:bg-pink-600 transition">
              <FaInstagram />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800 mt-8 py-4 text-center text-gray-500 text-sm">
        &copy; {new Date().getFullYear()} GeoVision AI. All rights reserved.
      </div>
    </footer>
  );
}
