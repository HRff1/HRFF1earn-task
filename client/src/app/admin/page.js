'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import { 
  UserGroupIcon, 
  ClipboardDocumentListIcon, 
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  BanknotesIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'admin') {
      router.push('/dashboard');
    } else if (user && user.role === 'admin') {
      fetchDashboardData();
    }
  }, [user, loading, router]);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/admin/dashboard');
      if (response.data.success) {
        setDashboardData(response.data.dashboard);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  if (loading || loadingData) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  const stats = dashboardData?.statistics || {};
  const recentActivities = dashboardData?.recentActivities || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Monitor platform performance and manage operations</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100">
              <UserGroupIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalUsers || 0}</p>
              <p className="text-xs text-success-600">+{stats.newUsersToday || 0} today</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100">
              <ClipboardDocumentListIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Tasks</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalTasks || 0}</p>
              <p className="text-xs text-blue-600">{stats.activeTasks || 0} active</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100">
              <CurrencyDollarIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Submissions</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalSubmissions || 0}</p>
              <p className="text-xs text-gray-500">All time</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-100">
              <BanknotesIcon className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Withdrawals</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalWithdrawals || 0}</p>
              <p className="text-xs text-gray-500">All time</p>
            </div>
          </div>
        </div>
      </div>

      {/* Submission Status Breakdown */}
      {dashboardData?.submissionStats && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Submission Status Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {dashboardData.submissionStats.map((stat) => (
              <div key={stat._id} className="text-center">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full mb-2 ${
                  stat._id === 'approved' ? 'bg-success-100' :
                  stat._id === 'pending' ? 'bg-warning-100' :
                  stat._id === 'rejected' ? 'bg-error-100' : 'bg-blue-100'
                }`}>
                  {stat._id === 'approved' ? (
                    <CheckCircleIcon className="w-6 h-6 text-success-600" />
                  ) : stat._id === 'pending' ? (
                    <ClockIcon className="w-6 h-6 text-warning-600" />
                  ) : stat._id === 'rejected' ? (
                    <ExclamationTriangleIcon className="w-6 h-6 text-error-600" />
                  ) : (
                    <ArrowTrendingUpIcon className="w-6 h-6 text-blue-600" />
                  )}
                </div>
                <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
                <p className="text-sm text-gray-600 capitalize">{stat._id.replace('_', ' ')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Withdrawal Status Breakdown */}
      {dashboardData?.withdrawalStats && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Withdrawal Status Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {dashboardData.withdrawalStats.map((stat) => (
              <div key={stat._id} className="text-center">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full mb-2 ${
                  stat._id === 'completed' ? 'bg-success-100' :
                  stat._id === 'pending' ? 'bg-warning-100' :
                  stat._id === 'failed' ? 'bg-error-100' : 'bg-blue-100'
                }`}>
                  {stat._id === 'completed' ? (
                    <CheckCircleIcon className="w-6 h-6 text-success-600" />
                  ) : stat._id === 'pending' ? (
                    <ClockIcon className="w-6 h-6 text-warning-600" />
                  ) : stat._id === 'failed' ? (
                    <ExclamationTriangleIcon className="w-6 h-6 text-error-600" />
                  ) : (
                    <BanknotesIcon className="w-6 h-6 text-blue-600" />
                  )}
                </div>
                <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
                <p className="text-sm text-gray-600 capitalize">{stat._id}</p>
                <p className="text-xs text-gray-500">₹{stat.totalAmount.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Users */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Users</h3>
          {recentActivities.users && recentActivities.users.length > 0 ? (
            <div className="space-y-3">
              {recentActivities.users.map((user) => (
                <div key={user._id} className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-600">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No recent users</p>
          )}
        </div>

        {/* Recent Submissions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Submissions</h3>
          {recentActivities.submissions && recentActivities.submissions.length > 0 ? (
            <div className="space-y-3">
              {recentActivities.submissions.map((submission) => (
                <div key={submission._id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {submission.task?.title || 'Unknown Task'}
                    </p>
                    <p className="text-xs text-gray-500">
                      by {submission.user?.name || 'Unknown User'}
                    </p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    submission.status === 'approved' ? 'bg-success-100 text-success-800' :
                    submission.status === 'pending' ? 'bg-warning-100 text-warning-800' :
                    submission.status === 'rejected' ? 'bg-error-100 text-error-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {submission.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No recent submissions</p>
          )}
        </div>

        {/* Recent Withdrawals */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Withdrawals</h3>
          {recentActivities.withdrawals && recentActivities.withdrawals.length > 0 ? (
            <div className="space-y-3">
              {recentActivities.withdrawals.map((withdrawal) => (
                <div key={withdrawal._id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      ₹{withdrawal.amount}
                    </p>
                    <p className="text-xs text-gray-500">
                      by {withdrawal.user?.name || 'Unknown User'}
                    </p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    withdrawal.status === 'completed' ? 'bg-success-100 text-success-800' :
                    withdrawal.status === 'pending' ? 'bg-warning-100 text-warning-800' :
                    withdrawal.status === 'failed' ? 'bg-error-100 text-error-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {withdrawal.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No recent withdrawals</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a href="/admin/users" className="btn-outline flex items-center justify-center text-center">
            <UserGroupIcon className="w-5 h-5 mr-2" />
            Manage Users
          </a>
          <a href="/admin/tasks" className="btn-outline flex items-center justify-center text-center">
            <ClipboardDocumentListIcon className="w-5 h-5 mr-2" />
            Manage Tasks
          </a>
          <a href="/admin/submissions" className="btn-outline flex items-center justify-center text-center">
            <CurrencyDollarIcon className="w-5 h-5 mr-2" />
            Review Submissions
          </a>
          <a href="/admin/withdrawals" className="btn-outline flex items-center justify-center text-center">
            <BanknotesIcon className="w-5 h-5 mr-2" />
            Process Withdrawals
          </a>
        </div>
      </div>
    </div>
  );
}