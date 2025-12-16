'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Cookies from 'js-cookie';
import Link from 'next/link';
import {
  Users,
  Briefcase,
  FileText,
  TrendingUp,
  Shield,
  Activity,
  UserCheck,
  Settings,
  Database,
  Key,
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else if (user.role !== 'admin') {
        router.push('/dashboard');
      } else {
        fetchAdminData();
      }
    }
  }, [user, authLoading, router]);

  const fetchAdminData = async () => {
    try {
      const token = Cookies.get('token');
      const response = await fetch('/api/admin/stats', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setRecentUsers(data.recentUsers);
        setRecentProjects(data.recentProjects);
        setRecentApplications(data.recentApplications);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Fetch admin data error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-10 h-10" />
            <h1 className="text-4xl font-extrabold">Admin Dashboard</h1>
          </div>
          <p className="text-purple-100 text-lg">
            Selamat datang, {user.name}! Kelola seluruh platform KaryaKita.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Quick Access Navigation */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Quick Access
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link 
              href="/admin/users"
              className="flex items-center gap-2 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border-2 border-blue-200 transition-colors"
            >
              <Users className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-900">Manage Users</span>
            </Link>
            <Link 
              href="/admin/projects"
              className="flex items-center gap-2 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg border-2 border-purple-200 transition-colors"
            >
              <Briefcase className="w-5 h-5 text-purple-600" />
              <span className="font-semibold text-purple-900">Manage Projects</span>
            </Link>
            <Link 
              href="/admin/check-auth"
              className="flex items-center gap-2 p-4 bg-orange-50 hover:bg-orange-100 rounded-lg border-2 border-orange-200 transition-colors"
            >
              <Key className="w-5 h-5 text-orange-600" />
              <span className="font-semibold text-orange-900">Check Auth</span>
            </Link>
            <Link 
              href="/admin/check-db"
              className="flex items-center gap-2 p-4 bg-green-50 hover:bg-green-100 rounded-lg border-2 border-green-200 transition-colors"
            >
              <Database className="w-5 h-5 text-green-600" />
              <span className="font-semibold text-green-900">Check Database</span>
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-md p-2 mb-8 flex gap-2 overflow-x-auto">
          <button
            onClick={() => {
              setActiveTab('overview');
              router.push('/admin');
            }}
            className={`px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Activity className="w-4 h-4 inline mr-2" />
            Overview
          </button>
          <button
            onClick={() => router.push('/admin/users')}
            className="px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap text-gray-600 hover:bg-gray-100"
          >
            <Users className="w-4 h-4 inline mr-2" />
            Users
          </button>
          <button
            onClick={() => router.push('/admin/projects')}
            className="px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap text-gray-600 hover:bg-gray-100"
          >
            <Briefcase className="w-4 h-4 inline mr-2" />
            Projects
          </button>
          <button
            onClick={() => {
              setActiveTab('applications');
              router.push('/admin#applications');
            }}
            className={`px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === 'applications'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <FileText className="w-4 h-4 inline mr-2" />
            Applications
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="animate-in">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Users */}
              <div className="stats-card group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Users</p>
                    <p className="text-4xl font-bold text-gray-900">{stats.users.total}</p>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center shadow-lg">
                    <Users className="w-8 h-8" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between text-sm">
                  <span className="text-gray-600">Pencari: {stats.users.pencari}</span>
                  <span className="text-gray-600">Pemberi: {stats.users.pemberi}</span>
                </div>
              </div>

              {/* Total Projects */}
              <div className="stats-card group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Projects</p>
                    <p className="text-4xl font-bold text-gray-900">{stats.projects.total}</p>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 text-white flex items-center justify-center shadow-lg">
                    <Briefcase className="w-8 h-8" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <span className="text-sm text-gray-600">Open: <strong className="text-green-600">{stats.projects.open}</strong></span>
                </div>
              </div>

              {/* Total Applications */}
              <div className="stats-card group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Applications</p>
                    <p className="text-4xl font-bold text-gray-900">{stats.applications.total}</p>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 text-white flex items-center justify-center shadow-lg">
                    <FileText className="w-8 h-8" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-2 text-xs">
                  <div className="text-center">
                    <div className="text-yellow-600 font-bold">{stats.applications.pending}</div>
                    <div className="text-gray-500">Pending</div>
                  </div>
                  <div className="text-center">
                    <div className="text-green-600 font-bold">{stats.applications.accepted}</div>
                    <div className="text-gray-500">Accepted</div>
                  </div>
                  <div className="text-center">
                    <div className="text-red-600 font-bold">{stats.applications.rejected}</div>
                    <div className="text-gray-500">Rejected</div>
                  </div>
                </div>
              </div>

              {/* Platform Health */}
              <div className="stats-card group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Platform Health</p>
                    <p className="text-4xl font-bold gradient-text">98%</p>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 text-white flex items-center justify-center shadow-lg">
                    <TrendingUp className="w-8 h-8" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <span className="text-sm text-green-600 font-semibold">All Systems Operational</span>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Users */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                  <h3 className="text-xl font-bold text-white flex items-center">
                    <UserCheck className="w-5 h-5 mr-2" />
                    Recent Users
                  </h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {recentUsers.map((user) => (
                    <div key={user._id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">{user.name}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            user.role === 'pencari'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {user.role}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Projects */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4">
                  <h3 className="text-xl font-bold text-white flex items-center">
                    <Briefcase className="w-5 h-5 mr-2" />
                    Recent Projects
                  </h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {recentProjects.map((project) => (
                    <div key={project._id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-gray-900 line-clamp-1">{project.title}</p>
                          <p className="text-sm text-gray-500">by {project.postedByName}</p>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                          {project.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === 'applications' && (
          <div className="bg-white rounded-xl shadow-lg p-6 animate-in">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Application Management</h2>
            <p className="text-gray-600">Application management features coming soon...</p>
            <p className="text-sm text-gray-500 mt-2">
              You'll be able to view and manage all applications from this panel.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}