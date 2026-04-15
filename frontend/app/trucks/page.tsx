'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';

interface Truck {
  _id: string;
  truckType: string;
  plateNumber: string;
  capacity: number;
  availability: boolean;
  currentLocation: { city: string };
  rating: number;
  routes: Array<{ from: string; to: string }>;
}

export default function TrucksPage() {
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/trucks')
      .then(res => res.json())
      .then(data => {
        if (data.trucks) setTrucks(data.trucks);
        else if (Array.isArray(data)) setTrucks(data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Available Trucks</h1>
            <p className="text-gray-500 mt-1">Find trucks for your cargo</p>
          </div>
          <a href="/post-truck" className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold">
            + Add Truck
          </a>
        </div>

        {loading && <p className="text-center py-12 text-gray-500">Loading trucks...</p>}
        {error && <p className="text-center py-12 text-red-500">Error: {error}</p>}
        
        {!loading && trucks.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500 mb-4">No trucks available yet</p>
            <a href="/post-truck" className="text-orange-500 font-semibold hover:underline">Post the first truck →</a>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trucks.map(truck => (
            <div key={truck._id} className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg text-gray-900">{truck.truckType}</h3>
                  <p className="text-sm text-gray-500">{truck.plateNumber}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${truck.availability ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {truck.availability ? 'Available' : 'Busy'}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <p className="flex justify-between"><span className="text-gray-500">Capacity</span><span className="font-medium">{truck.capacity} tonnes</span></p>
                <p className="flex justify-between"><span className="text-gray-500">Location</span><span className="font-medium">{truck.currentLocation?.city || 'N/A'}</span></p>
                <p className="flex justify-between"><span className="text-gray-500">Rating</span><span className="font-medium">⭐ {truck.rating || 'New'}</span></p>
              </div>
              {truck.routes?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">Routes</p>
                  <div className="flex flex-wrap gap-2">
                    {truck.routes.map((r, i) => (
                      <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">{r.from} → {r.to}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}