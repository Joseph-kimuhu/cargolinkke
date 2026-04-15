"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Truck, Menu, X } from "lucide-react";
import { useState } from "react";

const NAV = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Track Cargo", href: "/track" },
  { label: "Find Trucks", href: "/trucks" },
  { label: "Book Now", href: "/book" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <span className="bg-orange-500 text-white p-1.5 rounded-lg">
            <Truck size={18} />
          </span>
          <span className="text-orange-500">CargoLink</span>
          <span className="text-gray-900">KE</span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1">
          {NAV.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname.startsWith(href)
                  ? "bg-orange-50 text-orange-600"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2">
            Log In
          </Link>
          <Link
            href="/register"
            className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-5 py-2 rounded-full transition-colors"
          >
            Register
          </Link>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-gray-100 bg-white px-6 py-4 flex flex-col gap-2">
          {NAV.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium ${
                pathname.startsWith(href) ? "bg-orange-50 text-orange-600" : "text-gray-700"
              }`}
            >
              {label}
            </Link>
          ))}
          <hr className="my-2 border-gray-100" />
          <Link href="/login" onClick={() => setOpen(false)} className="px-4 py-2.5 text-sm font-medium text-gray-700">
            Log In
          </Link>
          <Link
            href="/register"
            onClick={() => setOpen(false)}
            className="bg-orange-500 text-white text-sm font-semibold px-4 py-2.5 rounded-full text-center"
          >
            Register
          </Link>
        </div>
      )}
    </nav>
  );
}
