import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
    return (
        <nav className="fixed top-0 left-0 w-full bg-white z-50 border-b border-fc-border px-6 py-4 flex items-center justify-center">
            <Link href="/" className="flex items-center justify-center">
                <Image src="/logo.jpg" alt="FreechargeBiz Logo" width={200} height={40} className="object-contain" priority />
            </Link>
        </nav>
    );
}
