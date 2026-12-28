"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Mail, MapPin, Phone, Send, Tag } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-label="X">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    api.get("/api/categories").then((r) => setCategories((r.data || []).slice(0, 5))).catch(() => {});
  }, []);
  return (
    <footer className="bg-neutral text-neutral-content mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 text-xl font-extrabold font-display">
            <span className="bg-primary text-primary-content rounded-xl p-1.5"><Tag size={20} /></span>
            Bechedaw<span className="text-accent -ml-2">.com</span>
          </Link>
          <p className="opacity-80 mt-4 text-sm leading-relaxed">
            Bangladesh&apos;s trusted community marketplace for pre-owned goods — verified sellers,
            moderated listings and secure payments, all in one place.
          </p>
          <div className="flex gap-2 mt-5">
            <a href="https://x.com" target="_blank" rel="noreferrer" className="btn btn-circle btn-sm btn-outline text-white border-white/40" aria-label="X"><XLogo /></a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="btn btn-circle btn-sm btn-outline text-white border-white/40 font-bold" aria-label="Facebook">f</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="btn btn-circle btn-sm btn-outline text-white border-white/40 font-bold" aria-label="Instagram">◎</a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" className="btn btn-circle btn-sm btn-outline text-white border-white/40 font-bold" aria-label="YouTube">▶</a>
          </div>
        </div>

        <nav>
          <h3 className="font-bold mb-4">Quick Links</h3>
          <ul className="space-y-2 opacity-85 text-sm">
            <li><Link href="/" className="hover:text-accent">Home</Link></li>
            <li><Link href="/listings" className="hover:text-accent">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-accent">Categories</Link></li>
            <li><Link href="/become-seller" className="hover:text-accent">Become a Seller</Link></li>
            <li><Link href="/register" className="hover:text-accent">Register</Link></li>
            {categories.map((c) => (
              <li key={c._id}><Link href={`/listings?category=${encodeURIComponent(c.name)}`} className="hover:text-accent">{c.name}</Link></li>
            ))}
          </ul>
        </nav>

        <nav>
          <h3 className="font-bold mb-4">Company</h3>
          <ul className="space-y-2 opacity-85 text-sm">
            <li><Link href="/about" className="hover:text-accent">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-accent">Contact</Link></li>
            <li><Link href="/about#terms" className="hover:text-accent">Terms &amp; Conditions</Link></li>
            <li><Link href="/about#privacy" className="hover:text-accent">Privacy Policy</Link></li>
          </ul>
          <ul className="space-y-2 opacity-85 text-sm mt-5">
            <li className="flex gap-2"><MapPin size={15} /> Gulshan Avenue, Dhaka 1212</li>
            <li className="flex gap-2"><Phone size={15} /> +880 1700-000000</li>
            <li className="flex gap-2"><Mail size={15} /> support@bechedaw.com</li>
          </ul>
        </nav>

        <div>
          <h3 className="font-bold mb-4">Stay in the loop</h3>
          <p className="opacity-80 text-sm">Fresh listings and price drops in your inbox, once a week.</p>
          <form
            className="join mt-4 w-full"
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.includes("@")) return toast.error("Enter a valid email address");
              toast.success("Subscribed! Welcome to the Bechedaw community.");
              setEmail("");
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="input input-bordered join-item w-full text-base-content"
            />
            <button className="btn btn-accent join-item" aria-label="Subscribe"><Send size={16} /></button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col sm:flex-row justify-between gap-2 text-sm opacity-75">
          <p>© {new Date().getFullYear()} Bechedaw.com — All rights reserved.</p>
          <p>Buy smart. Sell easy. Trust the community.</p>
        </div>
      </div>
    </footer>
  );
}
