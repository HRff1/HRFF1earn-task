'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import Link from 'next/link';
import { 
  CurrencyDollarIcon, 
  ClipboardDocumentListIcon, 
  CheckCircleIcon,
  ArrowTrendingUpIcon,
  UserGroupIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      fetchDashboardData();
    }
  }, [user, loading, router]);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, tasksRes] = await Promise.all([
        api.get('/submissions/stats'),
        api.get('/tasks?page=1&limit=5')
      ]);

      if (statsRes.data.success) {
        setDashboardData(statsRes.data.stats);
      }

      if (tasksRes.data.success) {
        setRecentTasks(tasksRes.data.tasks);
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

  if (!user) {
    return null;
  }

  const stats = [
    {
      title: 'Wallet Balance',
      value: `₹${user.wallet?.balance?.toFixed(2) || '0.00'}`,
      icon: CurrencyDollarIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      href: '/wallet'
    },
    {
      title: 'Total Earned',
      value: `₹${user.wallet?.totalEarned?.toFixed(2) || '0.00'}`,
      icon: ArrowTrendingUpIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      href: '/wallet'
    },
    {
      title: 'Tasks Completed',
      value: user.stats?.tasksCompleted || 0,
      icon: CheckCircleIcon,
      color: 'text-success-600',
      bgColor: 'bg-success-100',
      href: '/tasks'
    },
    {
      title: 'Pending Tasks',
      value: user.stats?.tasksPending || 0,
      icon: ClockIcon,
      color: 'text-warning-600',
      bgColor: 'bg-warning-100',
      href: '/submissions'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user.name}!
            </h1>
            <p className="text-gray-600 mt-1">
              {user.role === 'admin' ? 'Admin Dashboard' : 'Ready to earn some money today?'}
            </p>
          </div>
          {user.role === 'user' && (
            <div className="text-right">
              <p className="text-sm text-gray-600">Your Referral Code</p>
              <p className="text-lg font-mono font-bold text-primary-600">{user.referralCode}</p>
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Link
            key={stat.title}
            href={stat.href}
            className="card hover:shadow-md transition-shadow duration-200 block"
          >
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity & Available Tasks */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
          {dashboardData?.statusBreakdown?.length > 0 ? (
            <div className="space-y-3">
              {dashboardData.statusBreakdown.map((item) => (
                <div key={item._id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-3 ${
                      item._id === 'approved' ? 'bg-success-500' :
                      item._id === 'pending' ? 'bg-warning-500' :
                      item._id === 'rejected' ? 'bg-error-500' : 'bg-gray-500'
                    }`} />
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {item._id.replace('_', ' ')} Tasks
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">{item.count}</span>
                </div>
              ))}
              <div className="pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Total Earned</span>
                  <span className="text-sm font-bold text-success-600">
                    ₹{dashboardData.totalEarned?.toFixed(2) || '0.00'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No activity yet</p>
          )}
        </div>

        {/* Available Tasks */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Available Tasks</h2>
            <Link href="/tasks" className="text-sm text-primary-600 hover:text-primary-500">
              View All →
            </Link>
          </div>
          
          {recentTasks.length > 0 ? (
            <div className="space-y-3">
              {recentTasks.slice(0, 5).map((task) => (
                <Link
                  key={task._id}
                  href={`/tasks/${task._id}`}
                  className="block p-3 rounded-lg border border-gray-200 hover:border-primary-300 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900 line-clamp-1">
                        {task.title}
                      </h3>
                      <p className="text-xs text-gray-600 mt-1">
                        {task.category.replace('_', ' ').toUpperCase()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-success-600">₹{task.reward}</p>
                      <p className="text-xs text-gray-500">{task.estimatedTime}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No tasks available</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {user.role === 'user' && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link
              href="/tasks"
              className="flex flex-col items-center p-4 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <ClipboardDocumentListIcon className="w-8 h-8 text-primary-600 mb-2" />
              <span className="text-sm font-medium text-gray-900">Browse Tasks</span>
            </Link>
            <Link
              href="/submissions"
              className="flex flex-col items-center p-4 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <CheckCircleIcon className="w-8 h-8 text-success-600 mb-2" />
              <span className="text-sm font-medium text-gray-900">My Submissions</span>
            </Link>
            <Link
              href="/wallet"
              className="flex flex-col items-center p-4 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <CurrencyDollarIcon className="w-8 h-8 text-green-600 mb-2" />
              <span className="text-sm font-medium text-gray-900">Withdraw</span>
            </Link>
            <Link
              href="/referrals"
              className="flex flex-col items-center p-4 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <UserGroupIcon className="w-8 h-8 text-blue-600 mb-2" />
              <span className="text-sm font-medium text-gray-900">Refer Friends</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}