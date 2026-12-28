"use client";
import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const [busy, setBusy] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    setBusy(true);
    setTimeout(() => {
      toast.success("Message sent! Our team will reply within one working day.");
      e.target.reset();
      setBusy(false);
    }, 600);
  };
  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <p className="text-primary font-bold uppercase tracking-widest text-sm">Contact</p>
      <h1 className="text-3xl md:text-4xl font-extrabold mt-1">Talk to the Bechedaw team</h1>
      <p className="opacity-70 mt-2">Questions about an order, seller approval or payments? We are here to help.</p>
      <div className="grid gap-8 lg:grid-cols-[360px_1fr] mt-10 items-start">
        <div className="space-y-4">
          {[
            { icon: MapPin, title: "Office", text: "Gulshan Avenue, Dhaka 1212, Bangladesh" },
            { icon: Phone, title: "Phone", text: "+880 1700-000000 (Sat–Thu, 9am–8pm)" },
            { icon: Mail, title: "Email", text: "support@bechedaw.com" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="card bg-base-100 border border-base-300 shadow-sm p-5 flex flex-row gap-4">
              <span className="bg-primary/10 text-primary rounded-2xl p-3 h-fit"><Icon size={22} /></span>
              <div><p className="font-bold">{title}</p><p className="opacity-70 text-sm mt-1">{text}</p></div>
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="card bg-base-100 border border-base-300 shadow-sm p-6 md:p-8 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text font-semibold mb-2">Your name</span>
              <input required className="input input-bordered w-full" placeholder="Full name" />
            </label>
            <label className="form-control">
              <span className="label-text font-semibold mb-2">Email</span>
              <input required type="email" className="input input-bordered w-full" placeholder="you@example.com" />
            </label>
          </div>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Subject</span>
            <select className="select select-bordered w-full">
              <option>Order help</option><option>Seller approval</option><option>Payment issue</option><option>Report a listing</option><option>Other</option>
            </select>
          </label>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Message</span>
            <textarea required rows={5} className="textarea textarea-bordered w-full" placeholder="How can we help?" />
          </label>
          <button className="btn btn-primary gap-2" disabled={busy}>
            {busy ? <span className="loading loading-spinner loading-sm" /> : <Send size={16} />} Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
