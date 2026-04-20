'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Truck, ArrowLeft } from 'lucide-react';

const API_URL = 'http://localhost:5001';

export default function PostTruckPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    vehicle_type: '',
    plate_number: '',
    capacity_kg: '',
    capacity_volume: '',
    make: '',
    model: '',
    year: '',
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('user_id')) {
      router.push('/login');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const userId = localStorage.getItem('user_id');
    if (!userId) {
      router.push('/login');
      return;
    }
    
    try {
      const res = await fetch(`${API_URL}/api/trucks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          capacity_kg: parseFloat(formData.capacity_kg),
          year: formData.year ? parseInt(formData.year) : undefined,
        }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setMessage('Truck registered successfully!');
        setTimeout(() => router.push('/dashboard'), 1500);
      } else {
        setMessage(data.detail || 'Failed to register truck');
      }
    } catch (err) {
      setMessage('Error connecting to server');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <span className="text-xl font-bold text-orange-500 flex items-center gap-2">
            <span className="text-2xl">🚛</span>CargoLink <span className="text-gray-900">KE</span>
          </span>
          <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-orange-500 font-medium">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </nav>

      <div className="max-w-xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Truck className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Add Truck</h1>
              <p className="text-gray-500 text-sm">Register your truck for bookings</p>
            </div>
          </div>

          {message && (
            <div className={`p-4 rounded-lg mb-6 ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Vehicle Type *</label>
              <select
                required
                value={formData.vehicle_type}
                onChange={e => setFormData({ ...formData, vehicle_type: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
              >
                <option value="">Select vehicle type</option>
                <option value="Pickup">Pickup</option>
                <option value="Lorry">Lorry</option>
                <option value="Trailer">Trailer</option>
                <option value="Canter">Canter</option>
                <option value="Fuso">Fuso</option>
                <option value="Prime Mover">Prime Mover</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Plate Number *</label>
              <input
                required
                type="text"
                value={formData.plate_number}
                onChange={e => setFormData({ ...formData, plate_number: e.target.value })}
                placeholder="e.g., KAA 000A"
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Capacity (kg) *</label>
              <input
                required
                type="number"
                value={formData.capacity_kg}
                onChange={e => setFormData({ ...formData, capacity_kg: e.target.value })}
                placeholder="e.g., 10000"
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Make</label>
                <input
                  type="text"
                  value={formData.make}
                  onChange={e => setFormData({ ...formData, make: e.target.value })}
                  placeholder="e.g., Isuzu"
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={e => setFormData({ ...formData, model: e.target.value })}
                  placeholder="e.g., NPR"
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <input
                type="number"
                value={formData.year}
                onChange={e => setFormData({ ...formData, year: e.target.value })}
                placeholder="e.g., 2020"
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold py-4 rounded-xl transition-colors"
            >
              {loading ? 'Registering...' : 'Register Truck'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}