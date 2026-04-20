'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Users, Truck, Package, DollarSign, TrendingUp, Shield, LogOut, CheckCircle } from 'lucide-react';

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

export default function AdminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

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

    fetchData(userId);
  }, [router]);

  const fetchData = async (adminId: string) => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        fetch(`${API_URL}/api/admin/stats?admin_id=${adminId}`),
        fetch(`${API_URL}/api/admin/users?admin_id=${adminId}`),
      ]);
      
      setStats(await statsRes.json());
      setUsers(await usersRes.json());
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
      // Refresh users
      const usersRes = await fetch(`${API_URL}/api/admin/users?admin_id=${adminId}`);
      setUsers(await usersRes.json());
    } catch (err) {
      console.error('Error verifying user:', err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  if (loading || !stats) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gray-900 text-white px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-xl font-bold flex items-center gap-2">
              <span className="text-2xl">🛡️</span>Admin Panel
            </span>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-300 hover:text-white font-medium">
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-100">
            <Users className="w-8 h-8 text-blue-500 mb-2" />
            <div className="text-3xl font-bold">{stats.total_users}</div>
            <div className="text-gray-500 text-sm">Total Users</div>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100">
            <Truck className="w-8 h-8 text-orange-500 mb-2" />
            <div className="text-3xl font-bold">{stats.total_drivers}</div>
            <div className="text-gray-500 text-sm">Drivers</div>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100">
            <Package className="w-8 h-8 text-green-500 mb-2" />
            <div className="text-3xl font-bold">{stats.total_cargo}</div>
            <div className="text-gray-500 text-sm">Cargo Listings</div>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100">
            <DollarSign className="w-8 h-8 text-purple-500 mb-2" />
            <div className="text-3xl font-bold">KSh {stats.total_revenue.toLocaleString()}</div>
            <div className="text-gray-500 text-sm">Revenue</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 border-b border-gray-200 mb-6">
          {['overview', 'users', 'drivers', 'verification'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 px-2 font-medium border-b-2 transition-colors ${
                activeTab === tab ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 border border-gray-100">
              <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Cargo Owners</span>
                  <span className="font-semibold">{stats.total_owners}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Registered Trucks</span>
                  <span className="font-semibold">{stats.total_trucks}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Completed Trips</span>
                  <span className="font-semibold">{stats.completed_trips}</span>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 border border-gray-100">
              <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
              <p className="text-gray-500">No recent activity</p>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Name</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Email</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Role</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.length > 0 ? users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4">{user.full_name}</td>
                    <td className="px-6 py-4 text-gray-500">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === 'driver' ? 'bg-orange-100 text-orange-700' :
                        user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">No users yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'verification' && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Name</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Email</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Role</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Status</th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.length > 0 ? users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4">{user.full_name}</td>
                    <td className="px-6 py-4 text-gray-500">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === 'driver' ? 'bg-orange-100 text-orange-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {user.is_verified ? (
                        <span className="text-green-600">Verified</span>
                      ) : (
                        <span className="text-yellow-600">Pending</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {!user.is_verified && (
                        <button
                          onClick={() => handleVerifyUser(user.id)}
                          className="flex items-center gap-1 text-orange-600 hover:text-orange-700 font-medium"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Verify
                        </button>
                      )}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No users to verify</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}