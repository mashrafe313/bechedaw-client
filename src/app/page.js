"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  BadgeCheck, Bot, CreditCard, PackageCheck, Search, ShieldCheck,
  Star, Store, UserPlus,
} from "lucide-react";
import { api } from "@/lib/api";
import { EmptyState, ListingCard, ListingGridSkeleton } from "@/components/Shared";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5 },
};

export default function HomePage() {
  const [featured, setFeatured] = useState(null);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api.get("/api/listings?featured=true&limit=6&sort=popular")
      .then((r) => setFeatured(r.data || []))
      .catch(() => setFeatured([]));
    api.get("/api/categories").then((r) => setCategories(r.data || [])).catch(() => {});
    api.get("/api/reviews").then((r) => setReviews(r.data || [])).catch(() => {});
  }, []);

  const steps = [
    { icon: UserPlus, title: "Create your account", text: "Register as a Buyer, or choose \"I want to Sell\" and get verified by our admin team." },
    { icon: Store, title: "List or browse", text: "Sellers list pre-owned goods with photos and honest conditions. Buyers search and filter in seconds." },
    { icon: CreditCard, title: "Pay securely", text: "Checkout through SSLCommerz — your payment is verified server-side before the order confirms." },
    { icon: PackageCheck, title: "Receive & review", text: "The seller ships your item. Mark it delivered and leave a review that builds seller trust." },
  ];

  const benefits = [
    { icon: BadgeCheck, title: "Verified Sellers", text: "Every seller is reviewed and approved by an admin before they can list a single product." },
    { icon: ShieldCheck, title: "Moderated Listings", text: "Each listing passes admin moderation, so spam and scams never reach the marketplace." },
    { icon: CreditCard, title: "Secure Payments", text: "SSLCommerz checkout with server-side verification and a full transaction record." },
    { icon: Star, title: "Community Reviews", text: "Real buyer ratings after every delivered order keep sellers accountable." },
    { icon: Bot, title: "AI Shopping Assistant", text: "Describe what you need and the Bechedaw Assistant finds matching real listings instantly." },
    { icon: Search, title: "Advanced Search", text: "Filter by category, price range, condition and location — sorted your way, paginated." },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-neutral text-neutral-content">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1800&q=80"
          alt="Community marketplace"
          className="absolute inset-0 h-full w-full min-h-full object-cover object-center opacity-30"
        />
        <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-32">
          <motion.div {...fadeUp} className="max-w-3xl">
            <span className="badge badge-accent h-auto min-h-8 py-1.5 px-4 whitespace-normal text-center leading-snug font-semibold">🇧🇩 Bangladesh&apos;s community marketplace</span>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mt-5">
              Buy &amp; sell pre-owned goods, <span className="text-accent">without the chaos.</span>
            </h1>
            <p className="text-lg opacity-90 mt-5 max-w-2xl">
              Bechedaw.com replaces messy social-media buy-and-sell groups with verified sellers,
              moderated listings, secure payments and real community reviews.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/register" className="btn btn-accent btn-lg">Start Selling</Link>
              <Link href="/listings" className="btn btn-outline btn-lg text-white border-white/60 hover:bg-white hover:text-neutral">
                Explore Listings
              </Link>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-2 mt-10 text-sm opacity-90">
              <span>✓ Verified sellers</span>
              <span>✓ Secure SSLCommerz payment</span>
              <span>✓ AI shopping assistant</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured listings */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <motion.div {...fadeUp} className="flex flex-wrap items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-primary font-bold uppercase tracking-widest text-sm">Handpicked for you</p>
            <h2 className="text-3xl md:text-4xl font-extrabold mt-1">Featured Listings</h2>
          </div>
          <Link href="/listings" className="btn btn-outline btn-primary">View all listings →</Link>
        </motion.div>
        {featured === null ? (
          <ListingGridSkeleton />
        ) : featured.length === 0 ? (
          <EmptyState
            title="No featured listings yet"
            message="Our sellers are preparing fresh items. Browse the full marketplace in the meantime."
            href="/listings"
            cta="Browse Listings"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((listing, i) => (
              <motion.div key={listing._id} {...fadeUp} transition={{ duration: 0.45, delay: i * 0.06 }}>
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="bg-base-100 border-y border-base-300">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <motion.div {...fadeUp}>
            <p className="text-primary font-bold uppercase tracking-widest text-sm">Shop by category</p>
            <h2 className="text-3xl md:text-4xl font-extrabold mt-1 mb-8">Popular Categories</h2>
          </motion.div>
          <div className="grid gap-5 grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 8).map((cat, i) => (
              <motion.div key={cat._id} {...fadeUp} transition={{ duration: 0.45, delay: i * 0.05 }}>
                <Link
                  href={`/listings?category=${encodeURIComponent(cat.name)}`}
                  className="card overflow-hidden border border-base-300 shadow-sm hover:shadow-xl hover:-translate-y-1 transition group"
                >
                  <figure className="h-32 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cat.image} alt={cat.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <figcaption className="absolute bottom-3 left-4 text-white">
                      <p className="font-bold">{cat.name}</p>
                      <p className="text-xs opacity-85">{cat.listingCount || 0} listings</p>
                    </figcaption>
                  </figure>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto">
          <p className="text-primary font-bold uppercase tracking-widest text-sm">Simple &amp; safe</p>
          <h2 className="text-3xl md:text-4xl font-extrabold mt-1">How Bechedaw.com Works</h2>
        </motion.div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mt-10">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <motion.div key={title} {...fadeUp} transition={{ duration: 0.45, delay: i * 0.08 }}
              className="card bg-base-100 border border-base-300 shadow-sm p-6 relative">
              <span className="absolute top-4 right-5 text-5xl font-extrabold text-primary/10">{i + 1}</span>
              <span className="bg-primary/10 text-primary rounded-2xl p-3 w-fit"><Icon size={26} /></span>
              <h3 className="font-bold text-lg mt-4">{title}</h3>
              <p className="opacity-70 text-sm mt-2 leading-relaxed">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why choose */}
      <section className="bg-neutral text-neutral-content">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <motion.div {...fadeUp}>
            <p className="text-accent font-bold uppercase tracking-widest text-sm">Trust built in</p>
            <h2 className="text-3xl md:text-4xl font-extrabold mt-1 mb-10">Why Choose Bechedaw.com?</h2>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {benefits.map(({ icon: Icon, title, text }, i) => (
              <motion.div key={title} {...fadeUp} transition={{ duration: 0.45, delay: i * 0.06 }}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition">
                <span className="bg-accent/20 text-accent rounded-2xl p-3 w-fit block"><Icon size={24} /></span>
                <h3 className="font-bold text-lg mt-4">{title}</h3>
                <p className="opacity-80 text-sm mt-2 leading-relaxed">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <motion.div {...fadeUp}>
            <p className="text-primary font-bold uppercase tracking-widest text-sm">Community voices</p>
            <h2 className="text-3xl md:text-4xl font-extrabold mt-1 mb-8">What Buyers Say</h2>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((r) => (
              <motion.figure key={r._id} {...fadeUp} className="card bg-base-100 border border-base-300 shadow-sm p-6">
                <div className="flex gap-1 text-accent">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={17} className={i < r.rating ? "fill-accent" : "opacity-30"} />
                  ))}
                </div>
                <blockquote className="opacity-85 mt-3 leading-relaxed">“{r.comment}”</blockquote>
                <figcaption className="flex items-center gap-3 mt-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.reviewerImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(r.reviewerName || "Buyer")}&background=059669&color=fff&size=100`} alt="" className="w-10 h-10 rounded-full" />
                  <div>
                    <p className="font-bold text-sm">{r.reviewerName}</p>
                    <p className="text-xs opacity-60">bought {r.listingTitle}</p>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <motion.div {...fadeUp} className="rounded-[2rem] bg-primary text-primary-content px-6 py-14 md:p-16 text-center relative overflow-hidden">
          <h2 className="text-3xl md:text-4xl font-extrabold max-w-2xl mx-auto">
            Your unused items are someone else&apos;s treasure.
          </h2>
          <p className="opacity-90 mt-4 max-w-xl mx-auto">
            Join Bechedaw as a seller today — get verified, list your products, and reach buyers across Bangladesh.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Link href="/register" className="btn btn-accent btn-lg">Start Selling Today</Link>
            <Link href="/become-seller" className="btn btn-outline btn-lg text-white border-white/60 hover:bg-white hover:text-primary">
              Become a Seller
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
