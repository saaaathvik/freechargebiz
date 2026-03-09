import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-white flex flex-col pt-20">
            <Navbar />
            <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <h1 className="text-6xl font-bold text-fc-orange mb-4">404</h1>
                <h2 className="text-2xl font-bold text-fc-black mb-6">Page not found</h2>
                <p className="text-fc-grey mb-8">
                    The page you are looking for doesn&apos;t exist or has been moved.
                </p>
                <Link
                    href="/"
                    className="px-8 py-3 bg-fc-orange text-white font-bold rounded-full hover:bg-fc-orange-hover transition-colors"
                >
                    Back to Home
                </Link>
            </main>
        </div>
    );
}
