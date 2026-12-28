"use client";
import BecomeSellerForm from "@/components/BecomeSellerForm";
import { PrivateRoute } from "@/components/Shared";

export default function BecomeSellerPage() {
  return (
    <PrivateRoute>
      <div className="max-w-3xl mx-auto px-4 py-14">
        <p className="text-primary font-bold uppercase tracking-widest text-sm">Sell on Bechedaw</p>
        <h1 className="text-3xl md:text-4xl font-extrabold mt-1">Become a Seller</h1>
        <p className="opacity-70 mt-2 mb-8">
          Turn your pre-owned items into income. Apply below — once an admin approves your
          application, you can list products to buyers across Bangladesh.
        </p>
        <BecomeSellerForm />
      </div>
    </PrivateRoute>
  );
}
