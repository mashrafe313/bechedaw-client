import Link from "next/link";
import { BadgeCheck, Bot, CreditCard, ShieldCheck } from "lucide-react";

export const metadata = { title: "About Us — Bechedaw.com" };

export default function AboutPage() {
  const values = [
    { icon: BadgeCheck, title: "Verified sellers", text: "Admins review every seller application before listing tools unlock." },
    { icon: ShieldCheck, title: "Moderated listings", text: "Every product is checked before it appears in the public marketplace." },
    { icon: CreditCard, title: "Secure payments", text: "SSLCommerz checkout with server-side verification on every transaction." },
    { icon: Bot, title: "AI assistance", text: "The Bechedaw Assistant finds real listings from a simple description." },
  ];
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <p className="text-primary font-bold uppercase tracking-widest text-sm">About us</p>
      <h1 className="text-4xl md:text-5xl font-extrabold mt-2 leading-tight">
        A trusted home for Bangladesh&apos;s pre-owned economy.
      </h1>
      <p className="text-lg opacity-80 mt-6 leading-relaxed">
        Bechedaw.com was built to replace the chaos of fragmented social-media buy-and-sell groups.
        Here, community members list products they no longer need and discover affordable second-hand
        goods nearby — with seller verification, listing moderation, structured search, secure online
        payment, buyer reviews and full admin oversight.
      </p>
      <div className="grid gap-6 sm:grid-cols-2 mt-12">
        {values.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card bg-base-100 border border-base-300 shadow-sm p-6">
            <span className="bg-primary/10 text-primary rounded-2xl p-3 w-fit"><Icon size={24} /></span>
            <h2 className="font-extrabold text-lg mt-4">{title}</h2>
            <p className="opacity-70 mt-2 leading-relaxed">{text}</p>
          </div>
        ))}
      </div>

      <section id="terms" className="mt-16 scroll-mt-28">
        <h2 className="text-2xl font-extrabold">Terms &amp; Conditions</h2>
        <ul className="list-disc pl-6 mt-4 space-y-2 opacity-80 leading-relaxed">
          <li>Sellers must describe item condition honestly and only list items they own.</li>
          <li>Listings are moderated; Bechedaw may reject or remove inappropriate listings.</li>
          <li>Payments are processed through SSLCommerz and confirmed only after verification.</li>
          <li>Buyers should inspect items on delivery and mark orders delivered when received.</li>
          <li>Abusive accounts may be banned by the admin team without notice.</li>
        </ul>
      </section>
      <section id="privacy" className="mt-12 scroll-mt-28">
        <h2 className="text-2xl font-extrabold">Privacy Policy</h2>
        <p className="opacity-80 mt-4 leading-relaxed">
          We store only the account, listing, order and payment information needed to run the
          marketplace. Passwords are hashed by our authentication provider, payment details are
          handled by SSLCommerz, and we never sell your personal data.
        </p>
      </section>
      <div className="text-center mt-16">
        <Link href="/listings" className="btn btn-primary btn-lg">Start Exploring</Link>
      </div>
    </div>
  );
}
