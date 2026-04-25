'use client';

import { useState, useEffect } from 'react';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Contact', href: '#contact' },
];

const FEATURES = [
  {
    icon: '📍',
    title: 'Live GPS Tracking',
    desc: 'Watch your cargo move in real-time from Mombasa Port → Mai Mahiu → final destination.',
    gradient: 'from-orange-400 to-red-400',
  },
  {
    icon: '🚛',
    title: 'Find Truck Near Me',
    desc: 'Instantly see available trucks near your pickup point. Book in under 2 minutes.',
    gradient: 'from-blue-400 to-cyan-400',
  },
  {
    icon: '💰',
    title: 'Price Comparison',
    desc: 'Compare rates from multiple transporters side-by-side. Like Uber, but for cargo.',
    gradient: 'from-green-400 to-emerald-400',
  },
  {
    icon: '🔔',
    title: 'Delay Alerts',
    desc: 'Get SMS & WhatsApp alerts at every checkpoint — pickup, border crossing, delivery.',
    gradient: 'from-purple-400 to-pink-400',
  },
  {
    icon: '🔒',
    title: 'M-Pesa Escrow',
    desc: 'Payment is locked until delivery is confirmed. Neither side can cheat.',
    gradient: 'from-amber-400 to-yellow-400',
  },
  {
    icon: '⭐',
    title: 'Ratings & Trust',
    desc: 'Verified driver profiles and cargo owner reviews build a trusted marketplace.',
    gradient: 'from-rose-400 to-pink-400',
  },
];

const STEPS = [
  { step: '01', icon: '📝', title: 'Post Your Cargo', desc: 'Enter pickup, destination, cargo type and weight.' },
  { step: '02', icon: '🔗', title: 'Get Matched', desc: 'Platform finds available trucks nearby going your route.' },
  { step: '03', icon: '📱', title: 'Pay via M-Pesa', desc: 'Funds held in escrow — driver moves only after payment.' },
  { step: '04', icon: '🗺️', title: 'Track Live', desc: 'Watch your cargo move on the map until delivery.' },
];

const ROUTES = [
  'Mombasa → Nairobi',
  'Mombasa → Kampala', 
  'Mombasa → Kigali',
  'Nairobi → Naivasha SEZ',
  'Mai Mahiu → All Routes',
];

const TRUST_BADGES = [
  { icon: '🛡️', label: 'Escrow Protected' },
  { icon: '✓', label: 'Verified Drivers' },
  { icon: '📊', label: 'Real-time Tracking' },
  { icon: '💬', label: '24/7 Support' },
];

export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    try {
      const res = await fetch('http://localhost:5001/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      if (res.ok) {
        setSubmitted(true);
        setEmail('');
      } else {
        const data = await res.json();
        alert(data.message || 'Something went wrong');
      }
    } catch (err) {
      console.error('Signup error:', err);
      alert('Failed to join waitlist. Please try again.');
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-transparent'}`}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-bold text-orange-500 tracking-tight flex items-center gap-2">
            <span className="text-2xl">🚛</span>CargoLink <span className="text-gray-900">KE</span>
          </span>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
            <a href="/register" className="hover:text-orange-500 transition-colors relative group">
              Sign Up
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-500 transition-all group-hover:w-full" />
            </a>
            <a href="/login" className="hover:text-orange-500 transition-colors relative group">
              Sign In
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-500 transition-all group-hover:w-full" />
            </a>
            {NAV_LINKS.map((l) => (
              <a key={l.label} href={l.href} className="hover:text-orange-500 transition-colors relative group">
                {l.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-500 transition-all group-hover:w-full" />
              </a>
            ))}
          </div>
          <a href="/register" className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-5 py-2 rounded-full transition-all hover:shadow-lg hover:shadow-orange-500/25">
            Get Started
          </a>
        </div>
      </nav>

       {/* Hero */}
       <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-6">
         {/* Cargo-themed Background Pattern */}
         <div className="absolute inset-0 opacity-15">
           {/* Animated cargo trucks/containers silhouette pattern */}
           <div className="absolute inset-0" style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 100'%3E%3Cpath d='M20,50 L30,50 L30,70 L20,70 L20,50 M30,30 L30,80 L50,80 L50,30 L50,30 L30,30 M60,35 L60,75 L90,75 L90,35 L90,35 L100,35 L100,75 L120,75 L120,35 L120,35 L100,35 M100,25 L100,35 M120,25 L120,75 L150,75 L150,25 L150,25 L120,25 M160,30 L170,30 L170,50 Q175,55 170,60 L160,60 L160,30 M160,65 L170,65 L170,75 L155,75 L155,65 Z' stroke='%23f97316' stroke-width='2' fill='none' opacity='0.3'/%3E%3C/svg%3E")`,
             backgroundSize: '200px 200px',
             backgroundPosition: '0 0, 100px 100px',
           }} />
           
           {/* Glowing orbs */}
           <div className="absolute top-20 left-10 w-72 h-72 bg-orange-500/30 rounded-full blur-[120px]" />
           <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/30 rounded-full blur-[120px]" />
           <div className="absolute top-1/2 left-1/4 w-48 h-48 bg-amber-500/20 rounded-full blur-[100px]" />
         </div>
         
         {/* Map/route lines overlay */}
         <div className="absolute inset-0">
           <svg className="w-full h-full opacity-10" viewBox="0 0 100 100" preserveAspectRatio="none">
             <path d="M10,50 Q30,30 50,50 T90,50" stroke="url(#route-gradient)" strokeWidth="0.3" fill="none" />
             <path d="M10,30 Q30,10 50,30 T90,30" stroke="url(#route-gradient)" strokeWidth="0.2" fill="none" />
             <path d="M10,70 Q30,50 50,70 T90,70" stroke="url(#route-gradient)" strokeWidth="0.2" fill="none" />
             <defs>
               <linearGradient id="route-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                 <stop offset="0%" stopColor="#f97316" />
                 <stop offset="100%" stopColor="#3b82f6" />
               </linearGradient>
             </defs>
           </svg>
         </div>
         
         {/* Animated cargo container shapes */}
         <div className="absolute top-32 right-32 w-16 h-20 bg-orange-600/20 border-2 border-orange-500/30 rounded-md animate-pulse" />
         <div className="absolute bottom-40 left-20 w-12 h-16 bg-blue-500/20 border-2 border-blue-400/30 rounded-md animate-pulse" style={{animationDelay: '1s'}} />
         <div className="absolute top-48 left-1/3 w-14 h-18 bg-amber-500/20 border-2 border-amber-400/30 rounded-md animate-pulse" style={{animationDelay: '2s'}} />

         {/* Grid overlay */}
         <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTYwIDYwaDZ2LTZoLTZ2NHY2aDZ2LTZoLTZ2NHY2em02LTYweiIgZmlsbD0ibm9uZSIgZmlsbC1vcGFjaXR5PSIwLjEiLz48L3N2Zz4=')] opacity-30" />

        <div className="relative max-w-5xl mx-auto text-center z-10 pt-16">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-xs font-semibold px-4 py-2 rounded-full mb-8 animate-fade-in-up">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Now Live Across East Africa
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight text-white mb-6">
            Track & Book Cargo <br />
            <span className="bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">
              Mombasa to Anywhere
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            Real-time GPS tracking, instant truck booking, and M-Pesa escrow payments.
            The gap between Kenya Ports Authority and your destination — filled.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <a href="#get-started" className="group bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 rounded-full text-base transition-all hover:shadow-xl hover:shadow-orange-500/30 hover:-translate-y-1 flex items-center gap-2">
              Book a Truck
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </a>
            <a href="#how-it-works" className="border border-gray-500 hover:border-orange-400 text-gray-200 hover:text-white font-semibold px-8 py-4 rounded-full text-base transition-all hover:bg-white/5">
              See How It Works
            </a>
          </div>

          {/* Quick Route Pills */}
          <div className="flex flex-wrap justify-center gap-3 mb-16">
            {ROUTES.map((route) => (
              <span key={route} className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-300 text-sm hover:bg-white/10 hover:border-orange-500/50 transition-all cursor-pointer">
                {route}
              </span>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-xl mx-auto pt-8 border-t border-white/10">
            {[['500+', 'Verified Drivers'], ['50+', 'Routes Covered'], ['98%', 'On-Time Delivery']].map(([val, label]) => (
              <div key={label} className="text-center">
                <p className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">{val}</p>
                <p className="text-sm text-gray-400 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* Trust Badges */}
      <section className="py-8 px-6 bg-gray-50 border-b border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-8 md:gap-16">
          {TRUST_BADGES.map(({ icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-gray-600 text-sm font-medium">
              <span>{icon}</span>
              {label}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-28 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block text-orange-600 font-semibold text-sm tracking-wider uppercase mb-4">Features</span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Everything You Need</h2>
            <p className="text-gray-500 max-w-xl mx-auto text-lg">
              Built for cargo owners, logistics companies, and truck drivers across East Africa.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon, title, desc, gradient }, i) => (
              <div 
                key={title} 
                className="group p-8 rounded-3xl border border-gray-100 hover:border-transparent transition-all duration-500 hover:shadow-2xl hover:shadow-gray-900/5 relative overflow-hidden"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {/* Gradient orb on hover */}
                <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-20 rounded-full blur-3xl transition-all duration-500`} />
                
                <div className="relative">
                  <span className="text-4xl block mb-4">{icon}</span>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">{title}</h3>
                  <p className="text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-28 px-6 bg-gray-900 text-white relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px]" />

        <div className="max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="inline-block text-orange-400 font-semibold text-sm tracking-wider uppercase mb-4">How It Works</span>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">From Post to Delivery</h2>
            <p className="text-gray-400 max-w-xl mx-auto text-lg">4 simple steps to move your cargo safely across East Africa.</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map(({ step, icon, title, desc }, i) => (
              <div key={step} className="relative group">
                {/* Connection line */}
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-orange-500/50 to-transparent transform translate-x-2" />
                )}
                
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-500/30 transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl text-orange-400">{icon}</span>
                    <span className="text-3xl font-extrabold text-orange-500/30">{step}</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{title}</h3>
                  <p className="text-sm text-gray-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-28 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block text-orange-600 font-semibold text-sm tracking-wider uppercase mb-4">Pricing</span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Simple, Transparent</h2>
            <p className="text-gray-500 max-w-md mx-auto text-lg">No hidden fees. We take a small commission only on completed trips.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <div className="bg-white rounded-3xl p-8 border border-gray-100 hover:shadow-xl transition-shadow">
              <p className="text-sm font-semibold text-orange-600 uppercase tracking-wide mb-3">Cargo Owners</p>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-5xl font-extrabold text-gray-900">Free</span>
              </div>
              <p className="text-gray-500 mb-6">to post & book</p>
              <ul className="text-gray-600 space-y-3">
                {['Unlimited bookings', 'Live GPS tracking', 'M-Pesa escrow', 'Delay alerts'].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-gray-900 rounded-3xl p-8 relative overflow-hidden transform hover:scale-[1.02] transition-transform">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/20 rounded-full blur-3xl" />
              <span className="absolute top-4 right-4 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">Popular</span>
              
              <p className="text-sm font-semibold text-orange-400 uppercase tracking-wide mb-3">Logistics Companies</p>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-5xl font-extrabold text-white">KSh 4,999</span>
                <span className="text-gray-400">/mo</span>
              </div>
              <p className="text-gray-400 mb-6">subscription</p>
              <ul className="text-gray-300 space-y-3">
                {['Fleet dashboard', 'Priority matching', 'Analytics & reports', 'Reduced commission (3%)'].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center text-xs">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="get-started" className="py-28 px-6 bg-gradient-to-br from-orange-500 to-amber-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTYwIDYwaDZ2LTZoLTZ2NHY2aDZ2LTZoLTZ2NHY2em02LTYweiIgZmlsbD0ibm9uZSIgZmlsbC1vcGFjaXR5PSIwLjEiLz48L3N2Zz4=')] opacity-10" />
        
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6">Ready to Move Smarter?</h2>
          <p className="text-orange-100 text-lg mb-10 max-w-md mx-auto">
            Join hundreds of businesses already tracking cargo across East Africa.
          </p>
          
          {submitted ? (
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 max-w-md mx-auto">
              <p className="text-xl font-semibold mb-2">🎉 You're on the list!</p>
              <p className="text-orange-100">We'll notify you when CargoLink KE launches.</p>
            </div>
          ) : (
            <form className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto" onSubmit={handleSubmit}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="flex-1 px-6 py-4 rounded-full bg-white/10 border border-white/20 text-white placeholder-orange-200 focus:outline-none focus:bg-white/20 focus:border-white/40 backdrop-blur-sm transition-all"
              />
              <button
                type="submit"
                className="bg-white text-orange-600 font-semibold px-8 py-4 rounded-full hover:bg-orange-50 transition-colors shadow-lg hover:shadow-xl"
              >
                Get Early Access
              </button>
            </form>
          )}
          
          {!submitted && <p className="text-orange-200/80 text-sm mt-6">No spam. Unsubscribe anytime.</p>}
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-950 text-gray-400 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🚛</span>
              <span className="text-xl font-bold text-white">CargoLink KE</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="hover:text-orange-400 transition-colors">Terms</a>
              <a href="#" className="hover:text-orange-400 transition-colors">Privacy</a>
              <a href="#" className="hover:text-orange-400 transition-colors">Support</a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-sm">
            <p>Naivasha SEZ, Kenya · hello@cargolink.ke · +254 700 000 000</p>
            <p className="mt-2 text-gray-600">© {new Date().getFullYear()} CargoLink KE. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}