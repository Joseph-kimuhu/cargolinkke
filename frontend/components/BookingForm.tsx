'use client';

import { useState } from 'react';
import { ROUTES, CARGO_TYPES } from '@/lib/data';
import { getDistance, formatKES } from '@/lib/utils';
import { CargoType } from '@/lib/types';
import { Truck, MapPin, Calendar, Package, Phone, Mail, User, FileText } from 'lucide-react';

interface BookingFormProps {
  onSubmit?: (booking: any) => void;
}

export default function BookingForm({ onSubmit }: BookingFormProps) {
  const [formData, setFormData] = useState({
    pickupCity: '',
    deliveryCity: '',
    cargoDescription: '',
    cargoType: '' as CargoType | '',
    weight: '',
    weightUnit: 'tonnes',
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    ownerCompany: '',
    scheduledPickup: '',
    specialRequirements: [] as string[],
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const estimatePrice = () => {
    if (!formData.pickupCity || !formData.deliveryCity) return null;
    const distance = getDistance(formData.pickupCity, formData.deliveryCity);
    const pricePerKm = formData.cargoType === 'perishable' ? 120 : formData.cargoType === 'hazardous' ? 150 : 85;
    return distance * pricePerKm;
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.pickupCity) newErrors.pickupCity = 'Required';
    if (!formData.deliveryCity) newErrors.deliveryCity = 'Required';
    if (!formData.cargoDescription) newErrors.cargoDescription = 'Required';
    if (!formData.cargoType) newErrors.cargoType = 'Required';
    if (!formData.weight) newErrors.weight = 'Required';
    if (!formData.ownerName) newErrors.ownerName = 'Required';
    if (!formData.ownerPhone) newErrors.ownerPhone = 'Required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const price = estimatePrice();
    if (onSubmit) {
      onSubmit({ ...formData, weight: Number(formData.weight), price });
    } else {
      console.log('Booking submitted:', { ...formData, price });
      alert('Booking submitted! We will contact you shortly.');
    }
  };

  const price = estimatePrice();

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Book a Truck</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPin className="inline w-4 h-4 mr-1" /> Pickup Location
          </label>
          <select
            value={formData.pickupCity}
            onChange={(e) => setFormData({ ...formData, pickupCity: e.target.value })}
            className={`w-full px-4 py-3 rounded-lg border ${errors.pickupCity ? 'border-red-500' : 'border-gray-200'} focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors`}
          >
            <option value="">Select pickup location</option>
            {ROUTES.map((route) => (
              <option key={route} value={route}>{route}</option>
            ))}
          </select>
          {errors.pickupCity && <p className="text-red-500 text-xs mt-1">{errors.pickupCity}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPin className="inline w-4 h-4 mr-1" /> Delivery Location
          </label>
          <select
            value={formData.deliveryCity}
            onChange={(e) => setFormData({ ...formData, deliveryCity: e.target.value })}
            className={`w-full px-4 py-3 rounded-lg border ${errors.deliveryCity ? 'border-red-500' : 'border-gray-200'} focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors`}
          >
            <option value="">Select destination</option>
            {ROUTES.map((route) => (
              <option key={route} value={route}>{route}</option>
            ))}
          </select>
          {errors.deliveryCity && <p className="text-red-500 text-xs mt-1">{errors.deliveryCity}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Package className="inline w-4 h-4 mr-1" /> Cargo Type
          </label>
          <select
            value={formData.cargoType}
            onChange={(e) => setFormData({ ...formData, cargoType: e.target.value as CargoType })}
            className={`w-full px-4 py-3 rounded-lg border ${errors.cargoType ? 'border-red-500' : 'border-gray-200'} focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors`}
          >
            <option value="">Select cargo type</option>
            {CARGO_TYPES.map((type) => (
              <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
            ))}
          </select>
          {errors.cargoType && <p className="text-red-500 text-xs mt-1">{errors.cargoType}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Truck className="inline w-4 h-4 mr-1" /> Weight
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              placeholder="Weight"
              className={`flex-1 px-4 py-3 rounded-lg border ${errors.weight ? 'border-red-500' : 'border-gray-200'} focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors`}
            />
            <select
              value={formData.weightUnit}
              onChange={(e) => setFormData({ ...formData, weightUnit: e.target.value })}
              className="w-24 px-3 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
            >
              <option value="tonnes">tonnes</option>
              <option value="kg">kg</option>
            </select>
          </div>
          {errors.weight && <p className="text-red-500 text-xs mt-1">{errors.weight}</p>}
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <FileText className="inline w-4 h-4 mr-1" /> Cargo Description
        </label>
        <textarea
          value={formData.cargoDescription}
          onChange={(e) => setFormData({ ...formData, cargoDescription: e.target.value })}
          placeholder="Describe your cargo (e.g., 50 bags of cement, electronics, etc.)"
          rows={3}
          className={`w-full px-4 py-3 rounded-lg border ${errors.cargoDescription ? 'border-red-500' : 'border-gray-200'} focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors resize-none`}
        />
        {errors.cargoDescription && <p className="text-red-500 text-xs mt-1">{errors.cargoDescription}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="inline w-4 h-4 mr-1" /> Pickup Date (Optional)
          </label>
          <input
            type="date"
            value={formData.scheduledPickup}
            onChange={(e) => setFormData({ ...formData, scheduledPickup: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes (Optional)
          </label>
          <input
            type="text"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Any special instructions"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors"
          />
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6 mb-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <User className="inline w-5 h-5 mr-2" /> Contact Details
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Your Name *</label>
            <input
              type="text"
              value={formData.ownerName}
              onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
              placeholder="Full name"
              className={`w-full px-4 py-3 rounded-lg border ${errors.ownerName ? 'border-red-500' : 'border-gray-200'} focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors`}
            />
            {errors.ownerName && <p className="text-red-500 text-xs mt-1">{errors.ownerName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="inline w-4 h-4 mr-1" /> Phone Number *
            </label>
            <input
              type="tel"
              value={formData.ownerPhone}
              onChange={(e) => setFormData({ ...formData, ownerPhone: e.target.value })}
              placeholder="+254 700 000 000"
              className={`w-full px-4 py-3 rounded-lg border ${errors.ownerPhone ? 'border-red-500' : 'border-gray-200'} focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors`}
            />
            {errors.ownerPhone && <p className="text-red-500 text-xs mt-1">{errors.ownerPhone}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="inline w-4 h-4 mr-1" /> Email (Optional)
            </label>
            <input
              type="email"
              value={formData.ownerEmail}
              onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
              placeholder="your@email.com"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company (Optional)</label>
            <input
              type="text"
              value={formData.ownerCompany}
              onChange={(e) => setFormData({ ...formData, ownerCompany: e.target.value })}
              placeholder="Company name"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      {price && (
        <div className="bg-orange-50 rounded-xl p-4 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Estimated Price</span>
            <span className="text-2xl font-bold text-orange-600">{formatKES(price)}</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Final price may vary based on actual cargo details</p>
        </div>
      )}

      <button
        type="submit"
        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-4 rounded-xl transition-colors"
      >
        Submit Booking Request
      </button>

      <p className="text-xs text-gray-500 text-center mt-4">
        By booking, you agree to our terms. Payment via M-Pesa escrow for security.
      </p>
    </form>
  );
}
