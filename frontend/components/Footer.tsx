import Link from "next/link";
import { Truck, Mail, Phone, MapPin } from "lucide-react";

const LINKS = {
  Platform: [
    { label: "Track Cargo", href: "/track" },
    { label: "Find Trucks", href: "/trucks" },
    { label: "Book Transport", href: "/book" },
    { label: "Dashboard", href: "/dashboard" },
  ],
  Company: [
    { label: "About Us", href: "#" },
    { label: "Pricing", href: "/#pricing" },
    { label: "Blog", href: "#" },
    { label: "Careers", href: "#" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Cookie Policy", href: "#" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-4">
              <span className="bg-orange-500 text-white p-1.5 rounded-lg">
                <Truck size={18} />
              </span>
              <span className="text-orange-500">CargoLink</span>
              <span className="text-white">KE</span>
            </Link>
            <p className="text-sm leading-relaxed mb-6 max-w-xs">
              Kenya's real-time cargo tracking and booking platform. Connecting cargo owners, transporters, and drivers across East Africa.
            </p>
            <div className="flex flex-col gap-2 text-sm">
              <span className="flex items-center gap-2"><MapPin size={14} className="text-orange-500" /> Naivasha SEZ, Kenya</span>
              <span className="flex items-center gap-2"><Mail size={14} className="text-orange-500" /> hello@cargolink.ke</span>
              <span className="flex items-center gap-2"><Phone size={14} className="text-orange-500" /> +254 700 000 000</span>
            </div>
          </div>

          {/* Links */}
          {Object.entries(LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-white font-semibold text-sm mb-4">{title}</h4>
              <ul className="flex flex-col gap-2">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link href={href} className="text-sm hover:text-orange-400 transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-600">
          <p>© {new Date().getFullYear()} CargoLink KE. All rights reserved.</p>
          <p>Built for East Africa 🌍</p>
        </div>
      </div>
    </footer>
  );
}
