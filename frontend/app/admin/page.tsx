'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, Users, Truck, Package, Calendar, DollarSign, Shield,
  LogOut, CheckCircle, XCircle, Clock, AlertTriangle, TrendingUp,
  MapPin, Star, Activity, Settings, ChevronDown, Search, Filter,
  Eye, CheckSquare, XSquare, RefreshCw, Menu, X
} from 'lucide-react';

const API_URL = 'http://localhost:5001';

interface Stats {
  total_users: number;
  total_drivers: number;
  total_owners: number;
  total_trucks: number;
  total_cargo: number;
  completed_trips: number;
  total_revenue: number;
}

interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: string;
  is_verified: boolean;
  created_at: string;
}

interface Truck {
  id: string;
  user_id?: string;
  truckNumber?: string;
  plate_number?: string;
  truckType?: string;
  vehicle_type?: string;
  capacity?: number;
  capacity_kg?: number;
  capacityUnit?: string;
  capacity_volume?: string;
  driverName?: string;
  driver_name?: string;
  email?: string;
  phoneNumber?: string;
  driver_phone?: string;
  available?: boolean;
  is_available?: number;
  verified?: boolean;
  is_verified?: number;
  rating?: number;
  reviewCount?: number;
  currentLocation?: {
    city: string;
    county?: string;
    coordinates?: { lat: number; lng: number };
  };
  createdAt?: string;
}

interface Cargo {
  id: string;
  user_id?: string;
  cargoOwner?: {
    name: string;
    phoneNumber: string;
    email?: string;
    company?: string;
  };
  pickupLocation?: {
    city: string;
    county?: string;
    address?: string;
  };
  pickup_location?: string;
  deliveryLocation?: {
    city: string;
    county?: string;
    address?: string;
  };
  destination?: string;
  cargoDetails?: {
    description: string;
    type: string;
    weight: number;
    weightUnit: string;
  };
  cargo_type?: string;
  weight_kg?: number;
  price?: number;
  price_ksh?: number;
  status: string;
  paymentStatus?: string;
  truck?: string;
  createdAt?: string;
  created_at?: string;
}

interface Booking {
  id: string;
  cargo_id: string;
  truck_id: string;
  driver_id: string;
  driver_name?: string;
  status: string;
  payment_status: string;
  pickup_location: string;
  destination: string;
  cargo_type: string;
  price_ksh: number;
  created_at: string;
}

type Tab = 'dashboard' | 'users' | 'trucks' | 'cargo' | 'bookings' | 'payments';

export default function AdminPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Data states
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [cargo, setCargo] = useState<Cargo[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const userId = localStorage.getItem('user_id');
    const userRole = localStorage.getItem('user_role');

    if (!userId) {
      router.push('/login');
      return;
    }

    if (userRole !== 'admin') {
      router.push('/dashboard');
      return;
    }

    fetchAllData(userId);
  }, [router]);

  const fetchAllData = async (adminId: string) => {
    try {
      setLoading(true);
      const [statsRes, usersRes, trucksRes, cargoRes, bookingsRes] = await Promise.all([
        fetch(`${API_URL}/api/admin/stats?admin_id=${adminId}`),
        fetch(`${API_URL}/api/admin/users?admin_id=${adminId}`),
        fetch(`${API_URL}/api/trucks`),
        fetch(`${API_URL}/api/cargo`),
        fetch(`${API_URL}/api/bookings`),
      ]);

      const [statsData, usersData, trucksData, cargoData, bookingsData] = await Promise.all([
        statsRes.json(),
        usersRes.json(),
        trucksRes.json(),
        cargoRes.json(),
        bookingsRes.json(),
      ]);

      setStats(statsData);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setTrucks(Array.isArray(trucksData) ? trucksData : []);
      setCargo(Array.isArray(cargoData) ? cargoData : []);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
    setLoading(false);
  };

  const handleVerifyUser = async (userId: string) => {
    const adminId = localStorage.getItem('user_id');
    if (!adminId) return;

    try {
      await fetch(`${API_URL}/api/admin/users/${userId}/verify?admin_id=${adminId}`, {
        method: 'PUT',
      });
      setUsers(users.map(u => u.id === userId ? { ...u, is_verified: true } : u));
    } catch (err) {
      console.error('Error verifying user:', err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  const filterData = (data: any[]) => {
    return data.filter((item: any) => {
      const matchesSearch = Object.values(item).some((val: any) =>
        String(val).toLowerCase().includes(searchQuery.toLowerCase())
      );
      const matchesStatus = statusFilter === 'all' ||
        (item.status && item.status === statusFilter) ||
        (statusFilter === 'verified' && item.is_verified) ||
        (statusFilter === 'unverified' && !item.is_verified);
      return matchesSearch && matchesStatus;
    });
  };

  const STATS_CARDS = [
    { label: 'Total Users', value: stats?.total_users || 0, icon: Users, color: 'bg-blue-500', trend: '+12%' },
    { label: 'Drivers', value: stats?.total_drivers || 0, icon: Truck, color: 'bg-orange-500', trend: '+8%' },
    { label: 'Active Cargo', value: cargo.filter(c => ['pending', 'matched'].includes(c.status)).length, icon: Package, color: 'bg-green-500', trend: '+23%' },
    { label: 'Completed Trips', value: stats?.completed_trips || 0, icon: CheckCircle, color: 'bg-teal-500', trend: '+15%' },
    { label: 'Revenue', value: `KSh ${(stats?.total_revenue || 0).toLocaleString()}`, icon: DollarSign, color: 'bg-emerald-500', trend: '+31%' },
    { label: 'Trucks', value: stats?.total_trucks || 0, icon: Truck, color: 'bg-amber-500', trend: '+5%' },
  ];

  const TAB_ITEMS: { id: Tab; label: string; icon: React.ElementType; count?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users, count: users.length },
    { id: 'trucks', label: 'Trucks', icon: Truck, count: trucks.length },
    { id: 'cargo', label: 'Cargo', icon: Package, count: cargo.filter(c => ['pending', 'matched'].includes(c.status)).length },
    { id: 'bookings', label: 'Bookings', icon: Calendar, count: bookings.length },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-800">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold">
              <span className="text-2xl">🚛</span>
              <span>CargoLink</span>
              <span className="text-orange-500">KE</span>
              <span className="ml-2 text-xs bg-orange-500 px-2 py-0.5 rounded text-white">Admin</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {TAB_ITEMS.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-orange-500 text-white'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </span>
                  {item.count !== undefined && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      activeTab === item.id ? 'bg-white/20' : 'bg-gray-800'
                    }`}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Admin Info */}
          <div className="p-4 border-t border-gray-800">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-sm">Administrator</p>
                <p className="text-xs text-gray-400">admin@cargolink.ke</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden text-gray-600 hover:text-gray-900"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 capitalize">{activeTab}</h1>
                <p className="text-sm text-gray-500">Manage your platform</p>
              </div>
            </div>

            {/* Search & Filters */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 w-64"
                />
              </div>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="matched">Matched</option>
                <option value="in_transit">In Transit</option>
                <option value="delivered">Delivered</option>
                <option value="completed">Completed</option>
                <option value="unverified">Unverified</option>
                <option value="verified">Verified</option>
              </select>
              <button
                onClick={() => fetchAllData(localStorage.getItem('user_id') || '')}
                className="p-2 text-gray-600 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                title="Refresh"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-6">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {STATS_CARDS.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                          <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                          <span className="text-xs text-green-600 font-medium mt-1 inline-flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            {stat.trend}
                          </span>
                        </div>
                        <div className={`${stat.color} p-3 rounded-lg`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Platform Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Activity Summary */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-orange-500" />
                    Platform Activity
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Package className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">Active Cargo</p>
                          <p className="text-sm text-gray-500"> awaiting booking</p>
                        </div>
                      </div>
                      <span className="text-2xl font-bold text-blue-600">
                        {cargo.filter(c => c.status === 'pending').length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                          <Truck className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                          <p className="font-medium">Available Trucks</p>
                          <p className="text-sm text-gray-500">ready for hire</p>
                        </div>
                      </div>
                      <span className="text-2xl font-bold text-orange-600">
                        {trucks.filter(t => t.is_available && t.is_verified).length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                          <Clock className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                          <p className="font-medium">In Transit</p>
                          <p className="text-sm text-gray-500">cargo on the move</p>
                        </div>
                      </div>
                      <span className="text-2xl font-bold text-amber-600">
                        {cargo.filter(c => c.status === 'in_transit').length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">Pending Verification</p>
                          <p className="text-sm text-gray-500">users awaiting approval</p>
                        </div>
                      </div>
                      <span className="text-2xl font-bold text-green-600">
                        {users.filter(u => !u.is_verified).length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Recent Bookings */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    Recent Bookings
                  </h3>
                  <div className="space-y-3">
                    {bookings.slice(0, 5).map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${
                            booking.status === 'completed' ? 'bg-green-500' :
                            booking.status === 'in_transit' ? 'bg-blue-500' :
                            booking.status === 'cancelled' ? 'bg-red-500' : 'bg-yellow-500'
                          }`} />
                          <div>
                            <p className="font-medium text-sm">
                              {booking.pickup_location} → {booking.destination}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(booking.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                          booking.status === 'in_transit' ? 'bg-blue-100 text-blue-700' :
                          booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {booking.status.replace('_', ' ')}
                        </span>
                      </div>
                    ))}
                    {bookings.length === 0 && (
                      <p className="text-gray-500 text-center py-4">No bookings yet</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <h3 className="text-lg font-semibold">All Users ({users.length})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Name</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Email</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Phone</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Role</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Status</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Joined</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filterData(users).map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium">{user.full_name}</td>
                        <td className="px-6 py-4 text-gray-500">{user.email}</td>
                        <td className="px-6 py-4 text-gray-500">{user.phone}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            user.role === 'driver' ? 'bg-orange-100 text-orange-700' :
                            user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {user.is_verified ? (
                            <span className="flex items-center gap-1 text-green-600 text-sm">
                              <CheckCircle className="w-4 h-4" /> Verified
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-yellow-600 text-sm">
                              <Clock className="w-4 h-4" /> Pending
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          {!user.is_verified && user.role !== 'admin' && (
                            <button
                              onClick={() => handleVerifyUser(user.id)}
                              className="flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700 font-medium"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Verify
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filterData(users).length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                          No users found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Trucks Tab */}
          {activeTab === 'trucks' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <h3 className="text-lg font-semibold">All Trucks ({trucks.length})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Plate Number</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Type</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Capacity (kg)</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Owner</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Status</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Verified</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Added</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filterData(trucks).map((truck) => (
                      <tr key={truck.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium">{truck.plate_number}</td>
                        <td className="px-6 py-4">
                          <span className="capitalize text-gray-700">{truck.vehicle_type}</span>
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {truck.capacity_kg.toLocaleString()} kg
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {users.find(u => u.id === truck.user_id)?.full_name || 'Unknown'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            truck.is_available
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {truck.is_available ? 'Available' : 'Booked'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {truck.is_verified ? (
                            <span className="flex items-center gap-1 text-green-600 text-sm">
                              <CheckCircle className="w-4 h-4" /> Yes
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-yellow-600 text-sm">
                              <Clock className="w-4 h-4" /> Pending
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {new Date(truck.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                    {filterData(trucks).length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                          No trucks found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Cargo Tab */}
          {activeTab === 'cargo' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <h3 className="text-lg font-semibold">Cargo Listings ({cargo.length})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Route</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Type</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Weight</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Price</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Status</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Owner</th>
                      <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Posted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filterData(cargo).map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-gray-400" />
                              {c.pickup_location}
                            </p>
                            <p className="text-sm text-gray-500">to {c.destination}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="capitalize text-gray-700">{c.cargo_type}</span>
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {c.weight_kg.toLocaleString()} kg
                        </td>
                        <td className="px-6 py-4 font-medium">
                          KSh {c.price_ksh.toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            c.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            c.status === 'matched' ? 'bg-blue-100 text-blue-700' :
                            c.status === 'in_transit' ? 'bg-orange-100 text-orange-700' :
                            c.status === 'delivered' ? 'bg-green-100 text-green-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {c.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {users.find(u => u.id === c.user_id)?.full_name || 'Unknown'}
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {new Date(c.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                    {filterData(cargo).length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                          No cargo listings found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Bookings Tab (the most important) */}
          {activeTab === 'bookings' && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    <Clock className="w-8 h-8 text-yellow-500" />
                    <div>
                      <p className="text-sm text-gray-500">Pending</p>
                      <p className="text-2xl font-bold">{bookings.filter(b => b.status === 'pending').length}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-8 h-8 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-500">Accepted</p>
                      <p className="text-2xl font-bold">{bookings.filter(b => b.status === 'accepted').length}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    <RefreshCw className="w-8 h-8 text-orange-500" />
                    <div>
                      <p className="text-sm text-gray-500">In Transit</p>
                      <p className="text-2xl font-bold">{bookings.filter(b => b.status === 'in_transit').length}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    <CheckSquare className="w-8 h-8 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-500">Delivered</p>
                      <p className="text-2xl font-bold">{bookings.filter(b => b.status === 'delivered').length}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bookings Table */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                  <h3 className="text-lg font-semibold">All Bookings ({bookings.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">ID</th>
                        <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Route</th>
                        <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Cargo Type</th>
                        <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Driver</th>
                        <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Payment</th>
                        <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Date</th>
                        <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filterData(bookings).map((booking) => (
                        <tr key={booking.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <span className="font-mono text-xs text-gray-500">
                              {booking.id.substring(0, 8)}...
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-medium text-sm flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-gray-400" />
                                {booking.pickup_location}
                              </p>
                              <p className="text-xs text-gray-500">to {booking.destination}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="capitalize text-gray-700 text-sm">
                              {booking.cargo_type}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-700">
                            {booking.driver_name || 'N/A'}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              booking.payment_status === 'paid' || booking.payment_status === 'released'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {booking.payment_status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-500 text-sm">
                            {new Date(booking.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                              booking.status === 'accepted' ? 'bg-blue-100 text-blue-700' :
                              booking.status === 'in_transit' ? 'bg-orange-100 text-orange-700' :
                              booking.status === 'delivered' ? 'bg-green-100 text-green-700' :
                              booking.status === 'completed' ? 'bg-teal-100 text-teal-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {booking.status.replace('_', ' ')}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {filterData(bookings).length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                            No bookings found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
