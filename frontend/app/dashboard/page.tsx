'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Truck, Package, MapPin, DollarSign, LogOut, Plus, ArrowRight, Clock, CheckCircle, XCircle } from 'lucide-react';

const API_URL = 'http://localhost:5001';

interface Cargo {
  id: string;
  pickup_location: string;
  destination: string;
  cargo_type: string;
  weight_kg: number;
  price_ksh: number;
  status: string;
  created_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [userRole, setUserRole] = useState('');
  const [cargo, setCargo] = useState<Cargo[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('cargo');
  const [showPostCargo, setShowPostCargo] = useState(false);
  const [loading, setLoading] = useState(true);

  const [cargoForm, setCargoForm] = useState({
    pickup_location: '',
    destination: '',
    cargo_type: '',
    weight_kg: '',
    description: '',
    price_ksh: '',
  });

  useEffect(() => {
    const role = localStorage.getItem('user_role');
    const userId = localStorage.getItem('user_id');
    setUserRole(role || '');

    if (!localStorage.getItem('user_id')) {
      router.push('/login');
      return;
    }

    fetchData(userId!, role!);
  }, [router]);

  const fetchData = async (userId: string, role: string) => {
    try {
      const cargoRes = await fetch(`${API_URL}/api/cargo?user_id=${userId}`);
      const cargoData = await cargoRes.json();
      setCargo(cargoData);

      if (role === 'cargo_owner') {
        const bookingsRes = await fetch(`${API_URL}/api/bookings?user_id=${userId}`);
        const bookingsData = await bookingsRes.json();
        setBookings(bookingsData);
      } else if (role === 'driver') {
        const bookingsRes = await fetch(`${API_URL}/api/bookings?driver_id=${userId}`);
        const bookingsData = await bookingsRes.json();
        setBookings(bookingsData);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    }
    setLoading(false);
  };

  const handlePostCargo = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = localStorage.getItem('user_id');
    if (!userId) return;

    try {
      const payload = {
        pickup_location: cargoForm.pickup_location,
        destination: cargoForm.destination,
        cargo_type: cargoForm.cargo_type,
        weight_kg: parseFloat(cargoForm.weight_kg),
        description: cargoForm.description || null,
        price_ksh: parseFloat(cargoForm.price_ksh),
      };
      
      const res = await fetch(`${API_URL}/api/cargo?user_id=${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      console.log('Cargo response:', data);

      if (res.ok) {
        setShowPostCargo(false);
        setCargoForm({
          pickup_location: '',
          destination: '',
          cargo_type: '',
          weight_kg: '',
          description: '',
          price_ksh: '',
        });
        // Refresh cargo list
        const cargoRes = await fetch(`${API_URL}/api/cargo?user_id=${userId}`);
        setCargo(await cargoRes.json());
      }
    } catch (err) {
      console.error('Error posting cargo:', err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'matched': return 'bg-blue-100 text-blue-700';
      case 'in_transit': return 'bg-orange-100 text-orange-700';
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'completed': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-xl font-bold text-orange-500 flex items-center gap-2">
              <span className="text-2xl">🚛</span>CargoLink <span className="text-gray-900">KE</span>
            </span>
            <span className="px-3 py-1 bg-orange-100 text-orange-700 text-sm font-medium rounded-full capitalize">
              {userRole.replace('_', ' ')}
            </span>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-600 hover:text-red-500 font-medium">
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {userRole === 'cargo_owner' && (
            <button
              onClick={() => setShowPostCargo(true)}
              className="bg-orange-500 hover:bg-orange-600 text-white p-6 rounded-xl flex items-center gap-4 transition-colors"
            >
              <Plus className="w-8 h-8" />
              <div className="text-left">
                <div className="font-semibold">Post New Cargo</div>
                <div className="text-sm text-orange-100">Ship goods to any destination</div>
              </div>
            </button>
          )}
          <Link
            href="/trucks"
            className="bg-white border border-gray-200 p-6 rounded-xl flex items-center gap-4 hover:border-orange-300 transition-colors"
          >
            <Truck className="w-8 h-8 text-gray-600" />
            <div className="text-left">
              <div className="font-semibold text-gray-900">Find Trucks</div>
              <div className="text-sm text-gray-500">Browse available vehicles</div>
            </div>
          </Link>
          <Link
            href="/drivers"
            className="bg-white border border-gray-200 p-6 rounded-xl flex items-center gap-4 hover:border-orange-300 transition-colors"
          >
            <MapPin className="w-8 h-8 text-gray-600" />
            <div className="text-left">
              <div className="font-semibold text-gray-900">Browse Drivers</div>
              <div className="text-sm text-gray-500">View driver profiles</div>
            </div>
          </Link>
        </div>

        {/* Post Cargo Modal */}
        {showPostCargo && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Post New Cargo</h2>
                <button onClick={() => setShowPostCargo(false)} className="text-gray-400 hover:text-gray-600">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handlePostCargo} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pickup Location *</label>
                  <input
                    required
                    type="text"
                    value={cargoForm.pickup_location}
                    onChange={e => setCargoForm({ ...cargoForm, pickup_location: e.target.value })}
                    placeholder="Mombasa Port"
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Destination *</label>
                  <input
                    required
                    type="text"
                    value={cargoForm.destination}
                    onChange={e => setCargoForm({ ...cargoForm, destination: e.target.value })}
                    placeholder="Nairobi"
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Cargo Type *</label>
                    <select
                      required
                      value={cargoForm.cargo_type}
                      onChange={e => setCargoForm({ ...cargoForm, cargo_type: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none"
                    >
                      <option value="">Select type</option>
                      <option value="general">General Goods</option>
                      <option value="electronics">Electronics</option>
                      <option value="perishable">Perishable</option>
                      <option value="machinery">Machinery</option>
                      <option value="textiles">Textiles</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg) *</label>
                    <input
                      required
                      type="number"
                      value={cargoForm.weight_kg}
                      onChange={e => setCargoForm({ ...cargoForm, weight_kg: e.target.value })}
                      placeholder="1000"
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={cargoForm.description}
                    onChange={e => setCargoForm({ ...cargoForm, description: e.target.value })}
                    placeholder="Describe your cargo..."
                    rows={2}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Your Price (KSh) *</label>
                  <input
                    required
                    type="number"
                    value={cargoForm.price_ksh}
                    onChange={e => setCargoForm({ ...cargoForm, price_ksh: e.target.value })}
                    placeholder="25000"
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  Post Cargo
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tabs */}
        {userRole === 'cargo_owner' && (
          <div className="flex gap-4 border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab('cargo')}
              className={`pb-3 px-2 font-medium border-b-2 transition-colors ${
                activeTab === 'cargo' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              My Cargo ({cargo.length})
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`pb-3 px-2 font-medium border-b-2 transition-colors ${
                activeTab === 'bookings' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              My Bookings ({bookings.length})
            </button>
          </div>
        )}

        {/* Cargo List */}
        {(activeTab === 'cargo' || userRole === 'driver') && cargo.length > 0 && (
          <div className="space-y-4">
            {cargo.map((item) => (
              <div key={item.id} className="bg-white rounded-xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-lg font-semibold">
                      <span>{item.pickup_location}</span>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                      <span>{item.destination}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-gray-500">
                      <span className="flex items-center gap-1">
                        <Package className="w-4 h-4" />
                        {item.weight_kg} kg
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        KSh {item.price_ksh.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">{item.cargo_type}</div>
                    <div className="flex items-center gap-1 text-sm text-gray-400 mt-1">
                      <Clock className="w-3 h-3" />
                      {new Date(item.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bookings List */}
        {activeTab === 'bookings' && bookings.length > 0 && (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-xl p-6 border border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        booking.payment_status === 'paid' ? 'bg-green-100 text-green-700' :
                        booking.payment_status === 'released' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        Payment: {booking.payment_status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-lg font-semibold">
                      <span>{booking.pickup_location}</span>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                      <span>{booking.destination}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-gray-500">
                      <span className="text-sm">Truck: {booking.plate_number}</span>
                      <span className="text-sm">Driver: {booking.driver_name}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-green-600">KSh {booking.price_ksh?.toLocaleString()}</div>
                    {booking.status === 'matched' && userRole === 'cargo_owner' && (
                      <button className="mt-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                        Pay via M-Pesa
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {cargo.length === 0 && !showPostCargo && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No cargo yet</h3>
            <p className="text-gray-500 mb-4">Post your first cargo to get started</p>
            <button
              onClick={() => setShowPostCargo(true)}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium"
            >
              Post Cargo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}