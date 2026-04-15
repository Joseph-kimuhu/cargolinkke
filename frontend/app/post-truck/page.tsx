'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Truck } from 'lucide-react';

export default function PostTruckPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    truckType: '',
    plateNumber: '',
    capacity: '',
    currentLocation: '',
    routeFrom: '',
    routeTo: '',
  });
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch('http://localhost:5000/api/trucks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          truckType: formData.truckType,
          plateNumber: formData.plateNumber,
          capacity: Number(formData.capacity),
          currentLocation: { city: formData.currentLocation },
          routes: formData.routeFrom && formData.routeTo ? [{ from: formData.routeFrom, to: formData.routeTo }] : [],
          availability: true,
        }),
      });
      
      if (res.ok) {
        setMessage('Truck posted successfully!');
        setTimeout(() => router.push('/trucks'), 1500);
      } else {
        const data = await res.json();
        setMessage(data.error || 'Failed to post truck');
      }
    } catch (err) {
      setMessage('Error connecting to server');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Truck className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Add Truck</h1>
              <p className="text-gray-500 text-sm">List your truck for bookings</p>
            </div>
          </div>

          {message && (
            <div className={`p-4 rounded-lg mb-6 ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Truck Type *</label>
              <select
                required
                value={formData.truckType}
                onChange={e => setFormData({ ...formData, truckType: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
              >
                <option value="">Select truck type</option>
                <option value="Pickup">Pickup</option>
                <option value="Lorry">Lorry</option>
                <option value="Trailer">Trailer</option>
                <option value="Canter">Canter</option>
                <option value="Fuso">Fuso</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Plate Number *</label>
              <input
                required
                type="text"
                value={formData.plateNumber}
                onChange={e => setFormData({ ...formData, plateNumber: e.target.value })}
                placeholder="e.g., KAA 000A"
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Capacity (tonnes) *</label>
              <input
                required
                type="number"
                value={formData.capacity}
                onChange={e => setFormData({ ...formData, capacity: e.target.value })}
                placeholder="e.g., 10"
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Current Location *</label>
              <input
                required
                type="text"
                value={formData.currentLocation}
                onChange={e => setFormData({ ...formData, currentLocation: e.target.value })}
                placeholder="e.g., Nairobi"
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Route From</label>
                <input
                  type="text"
                  value={formData.routeFrom}
                  onChange={e => setFormData({ ...formData, routeFrom: e.target.value })}
                  placeholder="e.g., Mombasa"
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Route To</label>
                <input
                  type="text"
                  value={formData.routeTo}
                  onChange={e => setFormData({ ...formData, routeTo: e.target.value })}
                  placeholder="e.g., Kampala"
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-4 rounded-xl transition-colors"
            >
              {loading ? 'Posting...' : 'Post Truck'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}