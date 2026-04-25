'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Truck, Package, MapPin, DollarSign, LogOut, Plus, ArrowRight, Clock,
  CheckCircle, XCircle, Navigation, Star, Calendar, FileText, User, Settings
} from 'lucide-react';

const API_URL = 'http://localhost:5001';

interface Cargo {
  id: string;
  pickupLocation?: { city: string };
  deliveryLocation?: { city: string };
  pickup_location?: string;
  destination?: string;
  cargoDetails?: { type: string; weight: number };
  cargo_type?: string;
  weight_kg?: number;
  price?: number;
  price_ksh?: number;
  status: string;
  createdAt?: string;
  created_at?: string;
  cargoOwner?: { name: string; phoneNumber: string };
}

interface Booking {
  id: string;
  status: string;
  paymentStatus: string;
  pickupLocation: string;
  destination: string;
  cargoDetails?: { type: string };
  cargo_type?: string;
  price?: number;
  createdAt?: string;
  created_at?: string;
  truck?: { truckNumber: string };
}

interface Truck {
  id: string;
  truckNumber: string;
  truckType: string;
  capacity: number;
  capacityUnit: string;
  driverName: string;
  phoneNumber: string;
  available: boolean;
  verified: boolean;
  rating: number;
  reviewCount: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [userRole, setUserRole] = useState('');
  const [userName, setUserName] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Data
  const [myCargo, setMyCargo] = useState<Cargo[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [myTruck, setMyTruck] = useState<Truck | null>(null);
  const [availableCargo, setAvailableCargo] = useState<Cargo[]>([]);
  const [availableTrucks, setAvailableTrucks] = useState<Truck[]>([]);

  // States
  const [showPostCargo, setShowPostCargo] = useState(false);
  const [cargoForm, setCargoForm] = useState({
    pickup_city: '', destination_city: '', cargo_type: '', weight: '', description: '', price: ''
  });

  useEffect(() => {
    const role = localStorage.getItem('user_role');
    const userId = localStorage.getItem('user_id');
    const name = localStorage.getItem('user_name') || '';
    setUserRole(role || '');
    setUserName(name);

    if (!userId) {
      router.push('/login');
      return;
    }

    fetchData(userId, role || '');
  }, [router]);

  const fetchData = async (userId: string, role: string) => {
    try {
      setLoading(true);

      if (role === 'cargo_owner') {
        const [cargoRes, bookingsRes, trucksRes] = await Promise.all([
          fetch(`${API_URL}/api/cargo?user_id=${userId}`),
          fetch(`${API_URL}/api/bookings?user_id=${userId}`),
          fetch(`${API_URL}/api/trucks?available=true`),
        ]);
        setMyCargo(await cargoRes.json());
        setMyBookings(await bookingsRes.json());
        const trucks = await trucksRes.json();
        setAvailableTrucks(Array.isArray(trucks) ? trucks.map((t: any) => ({
          id: t.id,
          truckNumber: t.plate_number,
          truckType: t.vehicle_type,
          capacity: t.capacity_kg,
          capacityUnit: t.capacity_volume || 'tonnes',
          driverName: '',
          phoneNumber: '',
          available: t.is_available === 1,
          verified: t.is_verified === 1,
          rating: 0,
          reviewCount: 0,
        })) : []);
      } else if (role === 'driver') {
        const [truckRes, bookingsRes, cargoRes] = await Promise.all([
          fetch(`${API_URL}/api/trucks?user_id=${userId}`),
          fetch(`${API_URL}/api/bookings?driver_id=${userId}`),
          fetch(`${API_URL}/api/cargo/available`),
        ]);
        const trucks = await truckRes.json();
        const truck = Array.isArray(trucks) ? trucks[0] : null;
        if (truck) {
          setMyTruck({
            ...truck,
            truckNumber: truck.plate_number,
            truckType: truck.vehicle_type,
            capacity: truck.capacity_kg,
            capacityUnit: truck.capacity_volume || 'tonnes',
            driverName: truck.driver_name || '',
            phoneNumber: truck.driver_phone || '',
            available: truck.is_available === 1,
            verified: truck.is_verified === 1,
            rating: truck.rating || 0,
            reviewCount: truck.review_count || 0,
          });
        } else {
          setMyTruck(null);
        }
        setMyBookings(await bookingsRes.json());
        setAvailableCargo(await cargoRes.json());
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
      const res = await fetch(`${API_URL}/api/cargo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          pickupLocation: { city: cargoForm.pickup_city },
          deliveryLocation: { city: cargoForm.destination_city },
          cargoDetails: { type: cargoForm.cargo_type, weight: parseFloat(cargoForm.weight) },
          description: cargoForm.description || '',
          price: parseFloat(cargoForm.price),
          status: 'pending',
        }),
      });

      if (res.ok) {
        setShowPostCargo(false);
        setCargoForm({ pickup_city: '', destination_city: '', cargo_type: '', weight: '', description: '', price: '' });
        fetchData(userId, 'cargo_owner');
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
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      matched: 'bg-blue-100 text-blue-700',
      accepted: 'bg-blue-100 text-blue-700',
      in_transit: 'bg-orange-100 text-orange-700',
      delivered: 'bg-green-100 text-green-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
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
        {/* CARGO OWNER DASHBOARD - Redesigned */}
        {userRole === 'cargo_owner' && (
          <>
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-4 rounded-xl text-white">
                <div className="flex items-center gap-2 mb-1"><Package className="w-5 h-5" /><p className="text-xs text-orange-100">My Cargo</p></div>
                <p className="text-xl font-bold">{myCargo.length}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <div className="flex items-center gap-2 mb-1"><CheckCircle className="w-5 h-5 text-green-500" /><p className="text-xs text-gray-500">Delivered</p></div>
                <p className="text-xl font-bold">{myBookings.filter(b => b.status === 'completed' || b.status === 'delivered').length}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <div className="flex items-center gap-2 mb-1"><Clock className="w-5 h-5 text-blue-500" /><p className="text-xs text-gray-500">In Transit</p></div>
                <p className="text-xl font-bold">{myBookings.filter(b => b.status === 'in_transit').length}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <div className="flex items-center gap-2 mb-1"><Truck className="w-5 h-5 text-amber-500" /><p className="text-xs text-gray-500">Trucks</p></div>
                <p className="text-xl font-bold">{availableTrucks.length}</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <button
                onClick={() => setShowPostCargo(true)}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-6 rounded-xl flex items-center gap-4 transition-all"
              >
                <Plus className="w-8 h-8" />
                <div className="text-left">
                  <div className="font-semibold text-lg">Post New Cargo</div>
                  <div className="text-sm text-orange-100">Ship goods to any destination</div>
                </div>
              </button>
              <Link href="/trucks" className="bg-white border border-gray-200 p-6 rounded-xl flex items-center gap-4 hover:border-orange-300 transition-colors">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Truck className="w-6 h-6 text-orange-600" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-gray-900">Find Trucks</div>
                  <div className="text-sm text-gray-500">{availableTrucks.length} available near you</div>
                </div>
              </Link>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-gray-200 mb-6 overflow-x-auto">
              <button onClick={() => setActiveTab('cargo')} className={`pb-3 px-4 font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === 'cargo' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>My Cargo ({myCargo.length})</button>
              <button onClick={() => setActiveTab('bookings')} className={`pb-3 px-4 font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === 'bookings' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Shipments ({myBookings.length})</button>
              <button onClick={() => setActiveTab('trucks')} className={`pb-3 px-4 font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === 'trucks' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Available Trucks</button>
            </div>

            {/* My Cargo Tab */}
            {activeTab === 'cargo' && (
              myCargo.length > 0 ? (
                <div className="space-y-4">
                  {myCargo.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>{item.status?.replace('_', ' ')}</span>
                          </div>
                          <h3 className="text-lg font-semibold">{item.pickup_location || item.pickupLocation?.city} → {item.destination || item.deliveryLocation?.city}</h3>
                          <p className="text-gray-500 text-sm mt-1">{item.cargo_type || item.cargoDetails?.type} • {item.weight_kg || item.cargoDetails?.weight} kg</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">KSh {item.price_ksh || item.price?.toLocaleString()}</p>
                          <p className="text-xs text-gray-400 mt-1">{item.created_at ? new Date(item.created_at).toLocaleDateString() : item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-white rounded-xl">
                  <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="w-10 h-10 text-orange-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No cargo posted yet</h3>
                  <p className="text-gray-500 mb-6">Post your first cargo to start shipping</p>
                  <button onClick={() => setShowPostCargo(true)} className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-xl font-semibold">Post Cargo</button>
                </div>
              )
            )}

            {/* My Bookings Tab */}
            {activeTab === 'bookings' && (
              <div className="space-y-4">
                {myBookings.map((booking) => (
                  <div key={booking.id} className="bg-white rounded-xl p-5 border border-gray-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>{booking.status?.replace('_', ' ')}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${booking.paymentStatus === 'paid' || booking.paymentStatus === 'released' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{booking.paymentStatus}</span>
                        </div>
                        <div className="flex items-center gap-3 text-lg font-semibold">
                          <span>{booking.pickupLocation}</span>
                          <ArrowRight className="w-5 h-5 text-gray-400" />
                          <span>{booking.destination}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-green-600">KSh {booking.price?.toLocaleString()}</div>
                        {booking.status === 'matched' && (
                          <button className="mt-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium">Pay Now</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {myBookings.length === 0 && (
                  <div className="text-center py-16 bg-white rounded-xl">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Calendar className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No shipments yet</h3>
                    <p className="text-gray-500">When a driver accepts your cargo, it will appear here.</p>
                  </div>
                )}
              </div>
            )}

            {/* Find Trucks Tab */}
            {activeTab === 'trucks' && (
              <div className="space-y-4">
                {availableTrucks.filter(t => t.available).map((truck) => (
                  <div key={truck.id} className="bg-white rounded-xl p-5 border border-gray-100 hover:border-orange-300 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                          <Truck className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-lg">{truck.truckNumber}</p>
                          <p className="text-sm text-gray-500 capitalize">{(truck.truckType || '').replace('_', ' ')} • {truck.capacity} {truck.capacityUnit}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">Available</span>
                        <Link 
                          href="/trucks"
                          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
                {availableTrucks.filter(t => t.available).length === 0 && (
                  <div className="text-center py-12 bg-white rounded-xl">
                    <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No trucks available</h3>
                    <p className="text-gray-500">Check back later for available trucks.</p>
                  </div>
                )}
              </div>
            )}

            {/* Post Cargo Modal */}
            {showPostCargo && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl max-w-lg w-full p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold">Post New Cargo</h2>
                    <button onClick={() => setShowPostCargo(false)} className="text-gray-400 hover:text-gray-600"><XCircle className="w-6 h-6" /></button>
                  </div>
                  <form onSubmit={handlePostCargo} className="space-y-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-2">Pickup City *</label><input required type="text" value={cargoForm.pickup_city} onChange={e => setCargoForm({ ...cargoForm, pickup_city: e.target.value })} placeholder="Mombasa" className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-2">Destination City *</label><input required type="text" value={cargoForm.destination_city} onChange={e => setCargoForm({ ...cargoForm, destination_city: e.target.value })} placeholder="Nairobi" className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">Cargo Type *</label><select required value={cargoForm.cargo_type} onChange={e => setCargoForm({ ...cargoForm, cargo_type: e.target.value })} className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none"><option value="">Select type</option><option value="general">General Goods</option><option value="electronics">Electronics</option><option value="perishable">Perishable</option><option value="machinery">Machinery</option><option value="textiles">Textiles</option></select></div>
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">Weight (tonnes) *</label><input required type="number" step="0.1" value={cargoForm.weight} onChange={e => setCargoForm({ ...cargoForm, weight: e.target.value })} placeholder="10" className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none" /></div>
                    </div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-2">Description</label><textarea value={cargoForm.description} onChange={e => setCargoForm({ ...cargoForm, description: e.target.value })} placeholder="Describe your cargo..." rows={2} className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-2">Your Price (KSh) *</label><input required type="number" value={cargoForm.price} onChange={e => setCargoForm({ ...cargoForm, price: e.target.value })} placeholder="25000" className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 outline-none" /></div>
                    <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg transition-colors">Post Cargo</button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}

        {/* DRIVER DASHBOARD - Redesigned */}
        {userRole === 'driver' && (
          <>
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-4 rounded-xl text-white">
                <div className="flex items-center gap-2 mb-1"><Truck className="w-5 h-5" /><p className="text-xs text-orange-100">Status</p></div>
                <p className="text-xl font-bold">{myTruck?.available ? 'Online' : 'Offline'}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <div className="flex items-center gap-2 mb-1"><Calendar className="w-5 h-5 text-blue-500" /><p className="text-xs text-gray-500">Active</p></div>
                <p className="text-xl font-bold">{myBookings.filter(b => ['accepted', 'in_transit'].includes(b.status)).length}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <div className="flex items-center gap-2 mb-1"><CheckCircle className="w-5 h-5 text-green-500" /><p className="text-xs text-gray-500">Completed</p></div>
                <p className="text-xl font-bold">{myBookings.filter(b => b.status === 'completed' || b.status === 'delivered').length}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-100">
                <div className="flex items-center gap-2 mb-1"><DollarSign className="w-5 h-5 text-green-600" /><p className="text-xs text-gray-500">Earned</p></div>
                <p className="text-xl font-bold">KSh {myBookings.filter(b => b.paymentStatus === 'released').reduce((sum, b) => sum + (b.price || 0), 0).toLocaleString()}</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-gray-200 mb-6 overflow-x-auto">
              <button onClick={() => setActiveTab('current')} className={`pb-3 px-4 font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === 'current' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Current Trip</button>
              <button onClick={() => setActiveTab('available')} className={`pb-3 px-4 font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === 'available' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Find Jobs ({availableCargo.length})</button>
              <button onClick={() => setActiveTab('history')} className={`pb-3 px-4 font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === 'history' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>History</button>
              {myTruck && <button onClick={() => setActiveTab('truck')} className={`pb-3 px-4 font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === 'truck' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>My Truck</button>}
            </div>

            {/* CURRENT TRIP - Big Action Buttons */}
            {activeTab === 'current' && (
              (() => {
                const activeBooking = myBookings.find(b => b.status === 'accepted' || b.status === 'in_transit');
                if (!activeBooking) {
                  return (
                    <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
                      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Truck className="w-10 h-10 text-gray-400" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">No Active Trip</h3>
                      <p className="text-gray-500 mb-6">Find cargo in the Jobs tab to start earning.</p>
                      <button onClick={() => setActiveTab('available')} className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg">Find Cargo</button>
                    </div>
                  );
                }
                return (
                  <div className="space-y-6">
                    {/* Trip Status Card */}
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white">
                      <div className="flex items-center justify-between mb-6">
                        <span className={`px-4 py-2 rounded-full text-sm font-semibold ${activeBooking.status === 'in_transit' ? 'bg-green-500' : 'bg-blue-500'}`}>
                          {activeBooking.status === 'in_transit' ? '🚚 In Transit' : '✅ Accepted'}
                        </span>
                        <span className="text-2xl font-bold text-green-400">KSh {activeBooking.price?.toLocaleString()}</span>
                      </div>
                      
                      {/* Route */}
                      <div className="mb-8">
                        <div className="flex items-center gap-4">
                          <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-400">Pickup</p>
                            <p className="text-xl font-semibold">{activeBooking.pickupLocation}</p>
                          </div>
                        </div>
                        <div className="w-0.5 h-12 bg-gray-600 ml-1.5 my-2"></div>
                        <div className="flex items-center gap-4">
                          <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-400">Delivery</p>
                            <p className="text-xl font-semibold">{activeBooking.destination}</p>
                          </div>
                        </div>
                      </div>

                      {/* Big Action Buttons */}
                      <div className="grid grid-cols-2 gap-4">
                        {activeBooking.status === 'accepted' && (
                          <button className="bg-blue-500 hover:bg-blue-600 py-5 rounded-xl font-bold text-lg">Start Trip</button>
                        )}
                        {activeBooking.status === 'in_transit' && (
                          <button className="bg-green-500 hover:bg-green-600 py-5 rounded-xl font-bold text-lg">Complete Delivery</button>
                        )}
                        <button className="bg-white/10 hover:bg-white/20 py-5 rounded-xl font-semibold">Call Customer</button>
                      </div>
                    </div>

                    {/* Cargo Info */}
                    <div className="bg-white rounded-xl p-6 border border-gray-100">
                      <h4 className="font-semibold mb-4">Cargo Details</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div><p className="text-gray-500">Type</p><p className="font-medium">{activeBooking.cargoDetails?.type || 'General'}</p></div>
                        <div><p className="text-gray-500">Status</p><p className="font-medium capitalize">{activeBooking.status.replace('_', ' ')}</p></div>
                      </div>
                    </div>
                  </div>
                );
              })()
            )}

            {/* Available Cargo Tab */}
            {activeTab === 'available' && (
              <div className="space-y-4">
                {availableCargo.filter(c => c.status === 'pending').map((cargo) => (
                  <div key={cargo.id} className="bg-white rounded-xl p-5 border border-gray-100 hover:border-orange-300 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 text-lg font-semibold mb-2">
                          <span className="text-blue-600">{cargo.pickup_location}</span>
                          <ArrowRight className="w-5 h-5 text-gray-400" />
                          <span className="text-green-600">{cargo.destination}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1"><Package className="w-4 h-4" />{cargo.weight_kg} kg</span>
                          <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" />KSh {cargo.price_ksh?.toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">KSh {cargo.price_ksh?.toLocaleString()}</p>
                        <button className="mt-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium">Accept</button>
                      </div>
                    </div>
                  </div>
                ))}
                {availableCargo.filter(c => c.status === 'pending').length === 0 && (
                  <div className="text-center py-12 bg-white rounded-xl">
                    <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No cargo available</h3>
                    <p className="text-gray-500">Check back later for new shipments.</p>
                  </div>
                )}
              </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <div className="space-y-3">
                {myBookings.filter(b => b.status === 'completed' || b.status === 'delivered').map((booking) => (
                  <div key={booking.id} className="bg-white rounded-xl p-4 border border-gray-100 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{booking.pickupLocation} → {booking.destination}</p>
                      <p className="text-sm text-gray-500">{booking.created_at ? new Date(booking.created_at).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">KSh {booking.price?.toLocaleString()}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${booking.paymentStatus === 'released' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{booking.paymentStatus}</span>
                    </div>
                  </div>
                ))}
                {myBookings.filter(b => b.status === 'completed' || b.status === 'delivered').length === 0 && (
                  <div className="text-center py-12 bg-white rounded-xl">
                    <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No completed trips yet</p>
                  </div>
                )}
              </div>
            )}

            {/* My Truck Tab */}
            {activeTab === 'truck' && myTruck && (
              <div className="bg-white rounded-xl p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold">My Truck</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${myTruck.verified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{myTruck.verified ? 'Verified' : 'Pending'}</span>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div><p className="text-sm text-gray-500">Plate</p><p className="font-semibold text-lg">{myTruck.truckNumber}</p></div>
                  <div><p className="text-sm text-gray-500">Type</p><p className="font-semibold text-lg capitalize">{(myTruck.truckType || '').replace('_', ' ')}</p></div>
                  <div><p className="text-sm text-gray-500">Capacity</p><p className="font-semibold text-lg">{myTruck.capacity} {myTruck.capacityUnit}</p></div>
                  <div><p className="text-sm text-gray-500">Status</p><p className="font-semibold text-lg">{myTruck.available ? 'Available' : 'Booked'}</p></div>
                </div>
              </div>
            )}

            {activeTab === 'truck' && !myTruck && (
              <div className="text-center py-12 bg-white rounded-xl">
                <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No truck registered</h3>
                <p className="text-gray-500 mb-4">Add your truck to start receiving bookings.</p>
                <Link href="/post-truck" className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium">Add Truck</Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
