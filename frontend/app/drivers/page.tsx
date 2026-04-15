'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';

interface Driver {
  _id: string;
  name: string;
  phone: string;
  experience: string;
  licenseNumber: string;
  availabilityStatus: string;
  currentLocation: { city: string };
  rating: number;
  totalTrips: number;
  isVerified: boolean;
  routes: Array<{ from: string; to: string }>;
}

export default function DriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/drivers')
      .then(res => res.json())
      .then(data => {
        if (data.drivers) setDrivers(data.drivers);
        else if (Array.isArray(data)) setDrivers(data);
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
            <h1 className="text-3xl font-bold text-gray-900">Verified Drivers</h1>
            <p className="text-gray-500 mt-1">Experienced drivers for your cargo</p>
          </div>
          <a href="/post-driver" className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold">
            + Add Driver
          </a>
        </div>

        {loading && <p className="text-center py-12 text-gray-500">Loading drivers...</p>}
        {error && <p className="text-center py-12 text-red-500">Error: {error}</p>}
        
        {!loading && drivers.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500 mb-4">No drivers registered yet</p>
            <a href="/post-driver" className="text-orange-500 font-semibold hover:underline">Register the first driver →</a>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {drivers.map(driver => (
            <div key={driver._id} className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <span className="text-xl text-orange-600">{driver.name.charAt(0)}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900 flex items-center gap-2">
                      {driver.name}
                      {driver.isVerified && <span className="text-green-500 text-sm">✓</span>}
                    </h3>
                    <p className="text-sm text-gray-500">{driver.experience} experience</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  driver.availabilityStatus === 'available' ? 'bg-green-100 text-green-700' : 
                  driver.availabilityStatus === 'busy' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {driver.availabilityStatus}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <p className="flex justify-between"><span className="text-gray-500">License</span><span className="font-medium">{driver.licenseNumber}</span></p>
                <p className="flex justify-between"><span className="text-gray-500">Location</span><span className="font-medium">{driver.currentLocation?.city || 'N/A'}</span></p>
                <p className="flex justify-between"><span className="text-gray-500">Rating</span><span className="font-medium">⭐ {driver.rating || 'New'}</span></p>
                <p className="flex justify-between"><span className="text-gray-500">Trips</span><span className="font-medium">{driver.totalTrips || 0}</span></p>
              </div>
              <button className="w-full mt-4 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg font-medium transition-colors">
                Contact {driver.phone}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}