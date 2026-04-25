'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, MapPin, Truck, Package, Clock, ArrowLeft, Phone, CheckCircle } from 'lucide-react';

const API_URL = 'http://localhost:5001';

interface BookingDetails {
  id: string;
  status: string;
  payment_status?: string;
  pickup_location: string;
  destination: string;
  cargo_type: string;
  weight_kg: number;
  price_ksh: number;
  plate_number: string;
  vehicle_type: string;
  current_lat?: number;
  current_lng?: number;
  current_location?: string;
  driver_name: string;
  driver_phone: string;
  pickup_time?: string;
  delivery_time?: string;
}

export default function TrackPage() {
  const router = useRouter();
  const [trackingId, setTrackingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<BookingDetails | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingId.trim()) return;

    setLoading(true);
    setError('');
    setBooking(null);

    try {
      const res = await fetch(`${API_URL}/api/bookings/${trackingId.trim()}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || 'Booking not found');
      }
      const data = await res.json();
      setBooking(data);
    } catch (err: any) {
      setError(err.message || 'Failed to find booking');
    }
    setLoading(false);
  };

  const getStatusInfo = (status: string) => {
    const statuses: Record<string, { label: string; color: string; icon: string }> = {
      pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700', icon: '⏳' },
      accepted: { label: 'Accepted', color: 'bg-blue-100 text-blue-700', icon: '✓' },
      in_transit: { label: 'In Transit', color: 'bg-orange-100 text-orange-700', icon: '🚚' },
      delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700', icon: '✓' },
      completed: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: '✓' },
      cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: '✕' },
    };
    return statuses[status] || { label: status, color: 'bg-gray-100 text-gray-700', icon: '?' };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-gray-600 hover:text-orange-500 font-medium">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
          <span className="text-xl font-bold text-orange-500 flex items-center gap-2">
            <span className="text-2xl">🚛</span>CargoLink <span className="text-gray-900">KE</span>
          </span>
          <div className="w-16"></div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Track Your Cargo</h1>
          <p className="text-gray-500">Enter your booking ID to see real-time location</p>
        </div>

        <form onSubmit={handleTrack} className="bg-white rounded-2xl p-6 shadow-sm mb-8">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                placeholder="Enter booking ID (e.g., abc123def456)"
                className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none text-lg"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !trackingId.trim()}
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white px-8 py-4 rounded-xl font-semibold transition-colors"
            >
              {loading ? 'Searching...' : 'Track'}
            </button>
          </div>
          {error && (
            <p className="text-red-500 mt-3 flex items-center gap-2">
              <span>⚠️</span> {error}
            </p>
          )}
        </form>

        {booking && (
          <div className="space-y-6">
            {/* Status Card */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-6 text-white">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-gray-400">Booking ID</p>
                  <p className="font-mono text-lg">{booking.id}</p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusInfo(booking.status).color}`}>
                  {getStatusInfo(booking.status).icon} {getStatusInfo(booking.status).label}
                </span>
              </div>

              {/* Route Progress */}
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-center">
                    <div className={`w-4 h-4 rounded-full mb-2 ${booking.status !== 'pending' ? 'bg-blue-500' : 'bg-gray-600'}`}></div>
                    <p className="text-sm text-gray-400">Pickup</p>
                    <p className="font-semibold">{booking.pickup_location}</p>
                  </div>
                  <div className="flex-1 mx-4 h-1 bg-gray-700 rounded-full relative overflow-hidden">
                    <div className={`absolute left-0 top-0 h-full bg-blue-500 transition-all ${booking.status === 'delivered' || booking.status === 'completed' ? 'w-full' : booking.status === 'in_transit' ? 'w-1/2' : 'w-0'}`}></div>
                  </div>
                  <div className="text-center">
                    <div className={`w-4 h-4 rounded-full mb-2 ${booking.status === 'delivered' || booking.status === 'completed' ? 'bg-green-500' : booking.status === 'in_transit' ? 'bg-green-500 animate-pulse' : 'bg-gray-600'}`}></div>
                    <p className="text-sm text-gray-400">Delivery</p>
                    <p className="font-semibold">{booking.destination}</p>
                  </div>
                </div>
              </div>

              {/* Current Location */}
              {booking.current_location && (
                <div className="mt-6 pt-6 border-t border-gray-700">
                  <p className="text-sm text-gray-400 mb-2">Current Location</p>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-orange-400" />
                    <span className="font-semibold">{booking.current_location}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Cargo Details */}
            <div className="bg-white rounded-xl p-6 border border-gray-100">
              <h3 className="font-semibold mb-4">Cargo Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Package className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Type</p>
                    <p className="font-medium capitalize">{booking.cargo_type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                    <Truck className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Weight</p>
                    <p className="font-medium">{booking.weight_kg} kg</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Truck className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Truck</p>
                    <p className="font-medium">{booking.plate_number}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 font-bold">KSh</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Price</p>
                    <p className="font-medium">KSh {booking.price_ksh?.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Driver Contact */}
            {(booking.status === 'accepted' || booking.status === 'in_transit') && (
              <div className="bg-white rounded-xl p-6 border border-gray-100">
                <h3 className="font-semibold mb-4">Driver Contact</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-xl">👨‍✈️</span>
                    </div>
                    <div>
                      <p className="font-medium">{booking.driver_name}</p>
                      <p className="text-sm text-gray-500">{booking.plate_number}</p>
                    </div>
                  </div>
                  <a
                    href={`tel:${booking.driver_phone}`}
                    className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2"
                  >
                    <Phone className="w-5 h-5" />
                    Call Driver
                  </a>
                </div>
              </div>
            )}

            {/* Payment Status */}
            {booking.payment_status && (
              <div className="bg-white rounded-xl p-6 border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Payment Status</p>
                    <p className="font-medium capitalize">{booking.payment_status}</p>
                  </div>
                  {booking.payment_status === 'paid' || booking.payment_status === 'released' ? (
                    <span className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="w-5 h-5" /> Paid
                    </span>
                  ) : (
                    <span className="text-yellow-600">Pending</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {!booking && !error && !loading && (
          <div className="text-center py-12 text-gray-500">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p>Enter a booking ID to track your shipment</p>
          </div>
        )}
      </div>
    </div>
  );
}