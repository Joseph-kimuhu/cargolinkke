'use client';

import { useState } from 'react';
import { Truck } from '@/lib/types';
import { TRUCKS, ROUTES, TRUCK_TYPES } from '@/lib/data';
import { formatKES, truckTypeLabel } from '@/lib/utils';
import { MapPin, Star, Phone, Shield, Truck as TruckIcon, ArrowRight } from 'lucide-react';

interface TruckListProps {
  trucks?: Truck[];
  onBook?: (truck: Truck) => void;
}

export default function TruckList({ trucks = TRUCKS, onBook }: TruckListProps) {
  const [filters, setFilters] = useState({
    from: '',
    to: '',
    truckType: '' as string,
    available: true
  });

  const filteredTrucks = trucks.filter(truck => {
    if (filters.from && !truck.routes.some(r => r.from.toLowerCase().includes(filters.from.toLowerCase()))) return false;
    if (filters.to && !truck.routes.some(r => r.to.toLowerCase().includes(filters.to.toLowerCase()))) return false;
    if (filters.truckType && truck.truckType !== filters.truckType) return false;
    return true;
  });

  const handleBook = (truck: Truck) => {
    if (onBook) {
      onBook(truck);
    } else {
      alert(`Booking request for truck ${truck.truckNumber} - Driver: ${truck.driverName}`);
    }
  };

  return (
    <div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">From</label>
            <select
              value={filters.from}
              onChange={(e) => setFilters({ ...filters, from: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
            >
              <option value="">Any location</option>
              {ROUTES.map((route) => (
                <option key={route} value={route}>{route}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">To</label>
            <select
              value={filters.to}
              onChange={(e) => setFilters({ ...filters, to: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
            >
              <option value="">Any destination</option>
              {ROUTES.map((route) => (
                <option key={route} value={route}>{route}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Truck Type</label>
            <select
              value={filters.truckType}
              onChange={(e) => setFilters({ ...filters, truckType: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
            >
              <option value="">All types</option>
              {TRUCK_TYPES.map((type) => (
                <option key={type} value={type}>{truckTypeLabel(type)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Availability</label>
            <select
              value={filters.available ? 'available' : 'all'}
              onChange={(e) => setFilters({ ...filters, available: e.target.value === 'available' })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
            >
              <option value="available">Available Only</option>
              <option value="all">Show All</option>
            </select>
          </div>
        </div>
      </div>

      <div className="text-sm text-gray-500 mb-4">
        Showing {filteredTrucks.length} trucks
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTrucks.map((truck) => (
          <div key={truck.id} className="bg-white rounded-xl border border-gray-100 hover:border-orange-200 hover:shadow-md transition-all p-5">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">{truck.truckNumber}</h3>
                  {truck.verified && (
                    <Shield className="w-4 h-4 text-green-500" />
                  )}
                </div>
                <p className="text-sm text-gray-500">{truck.driverName}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-semibold">{truck.rating}</span>
                </div>
                <p className="text-xs text-gray-400">{truck.reviewCount} trips</p>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <TruckIcon className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">{truckTypeLabel(truck.truckType)}</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-600">{truck.capacity} {truck.capacityUnit}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">{truck.currentLocation.city}</span>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-3 mb-4">
              <p className="text-xs text-gray-500 mb-2">Available Routes:</p>
              <div className="space-y-1">
                {truck.routes.slice(0, 3).map((route, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{route.from} <ArrowRight className="inline w-3 h-3 mx-1" /> {route.to}</span>
                    <span className="font-semibold text-orange-600">{formatKES(route.price)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <a
                href={`tel:${truck.phoneNumber}`}
                className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call
              </a>
              <button
                onClick={() => handleBook(truck)}
                disabled={!truck.available}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  truck.available 
                    ? 'bg-orange-500 hover:bg-orange-600 text-white' 
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {truck.available ? 'Book Now' : 'Unavailable'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredTrucks.length === 0 && (
        <div className="text-center py-12">
          <TruckIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No trucks found matching your criteria</p>
          <p className="text-sm text-gray-400">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}
