import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function LandingPage() {
  return (
    <div className="h-screen bg-white flex flex-col pt-16 overflow-hidden">
      <Navbar />

      <main className="flex-1 flex flex-col justify-center items-center px-4 py-4 max-w-4xl mx-auto w-full">
        <div className="text-center max-w-3xl flex flex-col items-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-fc-ai-orange-light text-fc-orange text-xs font-semibold mb-6">
            <span className="text-sm leading-none">✦</span>
            Powered by GPT-OSS 120B
          </div>

          {/* Hero Heading */}
          <h1 className="text-3xl md:text-5xl text-fc-black mb-4 tracking-tight leading-tight">
            Your AI Conversational Wealth Coach. <br className="hidden md:block" />
            <span className="font-bold text-fc-orange">Take your financial knowledge from Zero to Hero.</span>
          </h1>




          {/* CTA Group */}
          <div className="flex flex-col items-center gap-3 w-full">
            <Link
              href="/onboarding"
              className="inline-flex items-center justify-center bg-fc-orange text-white font-bold rounded-full px-8 py-3 text-base hover:bg-fc-orange-hover hover:-translate-y-1 hover:scale-105 transition-all duration-200 shadow-md w-full sm:w-auto"
            >
              Get Started
            </Link>
            <p className="text-xs text-fc-grey flex items-center gap-1.5">
              Your data stays private. We never store personal financial data.
            </p>
          </div>
        </div>
      </main>

      {/* Copyright Footer */}
      <footer className="w-full text-center py-4 mt-auto">
        <p className="text-fc-orange text-xs font-semibold">
          © Saathvik Balaji {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
