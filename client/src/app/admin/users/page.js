'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import toast from 'react-hot-toast';
import { 
  UserIcon, 
  PencilIcon,
  LockClosedIcon,
  CheckCircleIcon,
  XCircleIcon,
  CurrencyDollarIcon,
  ClipboardDocumentListIcon
} from '@heroicons/react/24/outline';

export default function AdminUsers() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'admin') {
      router.push('/dashboard');
    } else if (user && user.role === 'admin') {
      fetchUsers();
    }
  }, [user, loading, router, filter, search]);

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const params = new URLSearchParams({
        status: filter,
        search: search,
        page: '1',
        limit: '50'
      });
      
      const response = await api.get(`/admin/users?${params}`);
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleToggleActive = async (user) => {
    try {
      const response = await api.put(`/admin/users/${user._id}`, {
        isActive: !user.isActive
      });
      if (response.data.success) {
        toast.success(`User ${user.isActive ? 'deactivated' : 'activated'} successfully`);
        fetchUsers();
      }
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleChangeRole = async (user, newRole) => {
    if (window.confirm(`Are you sure you want to change ${user.name}'s role to ${newRole}?`)) {
      try {
        const response = await api.put(`/admin/users/${user._id}`, {
          role: newRole
        });
        if (response.data.success) {
          toast.success(`User role changed to ${newRole} successfully`);
          fetchUsers();
        }
      } catch (error) {
        toast.error('Failed to change user role');
      }
    }
  };

  const handleViewDetails = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const getStatusBadge = (isActive) => {
    return isActive ? 'bg-success-100 text-success-800' : 'bg-error-100 text-error-800';
  };

  const getRoleBadge = (role) => {
    return role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800';
  };

  if (loading || loadingUsers) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Users</h1>
          <p className="text-gray-600 mt-1">View and manage platform users</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">Status:</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">All Users</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-4">
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
            />
            <span className="text-sm text-gray-600">
              {users.length} user{users.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Users List */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">All Users</h2>
        {users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Balance
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                          <span className="text-sm font-medium text-gray-600">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                          {user.phone && (
                            <div className="text-xs text-gray-400">{user.phone}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleBadge(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleActive(user)}
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium cursor-pointer ${getStatusBadge(user.isActive)}`}
                      >
                        {user.isActive ? (
                          <CheckCircleIcon className="w-3 h-3 mr-1" />
                        ) : (
                          <XCircleIcon className="w-3 h-3 mr-1" />
                        )}
                        {user.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        ₹{user.wallet?.balance?.toFixed(2) || '0.00'}
                      </div>
                      <div className="text-xs text-gray-500">
                        Earned: ₹{user.wallet?.totalEarned?.toFixed(2) || '0.00'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleViewDetails(user)}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          <UserIcon className="w-4 h-4" />
                        </button>
                        {user.role === 'user' && (
                          <button
                            onClick={() => handleChangeRole(user, 'admin')}
                            className="text-purple-600 hover:text-purple-900"
                            title="Make Admin"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                        )}
                        {user.role === 'admin' && user._id !== selectedUser?._id && (
                          <button
                            onClick={() => handleChangeRole(user, 'user')}
                            className="text-blue-600 hover:text-blue-900"
                            title="Make User"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <UserIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
            <p className="text-gray-600">No users match your current filters.</p>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">User Details</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-1">Name</h4>
                    <p className="text-gray-900">{selectedUser.name}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-1">Email</h4>
                    <p className="text-gray-900">{selectedUser.email}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-1">Phone</h4>
                    <p className="text-gray-900">{selectedUser.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-1">Role</h4>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleBadge(selectedUser.role)}`}>
                      {selectedUser.role}
                    </span>
                  </div>
                </div>

                {/* Wallet Info */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Wallet Information</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Balance</p>
                        <p className="font-semibold text-gray-900">₹{selectedUser.wallet?.balance?.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Earned</p>
                        <p className="font-semibold text-success-600">₹{selectedUser.wallet?.totalEarned?.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Withdrawn</p>
                        <p className="font-semibold text-gray-900">₹{selectedUser.wallet?.totalWithdrawn?.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Activity Statistics</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Tasks Completed</p>
                        <p className="font-semibold text-gray-900">{selectedUser.stats?.tasksCompleted || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Tasks Pending</p>
                        <p className="font-semibold text-gray-900">{selectedUser.stats?.tasksPending || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Tasks Rejected</p>
                        <p className="font-semibold text-gray-900">{selectedUser.stats?.tasksRejected || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Referral Earnings</p>
                        <p className="font-semibold text-gray-900">₹{selectedUser.stats?.referralEarnings?.toFixed(2) || '0.00'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Details */}
                {(selectedUser.profile?.upiId || selectedUser.profile?.bankDetails) && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Payment Details</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      {selectedUser.profile?.upiId && (
                        <div className="mb-2">
                          <p className="text-sm text-gray-600">UPI ID</p>
                          <p className="font-medium text-gray-900">{selectedUser.profile.upiId}</p>
                        </div>
                      )}
                      {selectedUser.profile?.bankDetails && (
                        <div>
                          <p className="text-sm text-gray-600">Bank Details</p>
                          <p className="font-medium text-gray-900">
                            {selectedUser.profile.bankDetails.accountHolderName}
                          </p>
                          <p className="text-sm text-gray-600">
                            {selectedUser.profile.bankDetails.accountNumber} • {selectedUser.profile.bankDetails.ifscCode}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Account Info */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Account Information</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Account Status</p>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedUser.isActive)}`}>
                          {selectedUser.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Joined</p>
                        <p className="font-medium text-gray-900">
                          {new Date(selectedUser.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {selectedUser.lastLogin && (
                        <div>
                          <p className="text-sm text-gray-600">Last Login</p>
                          <p className="font-medium text-gray-900">
                            {new Date(selectedUser.lastLogin).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {selectedUser.referralCode && (
                        <div>
                          <p className="text-sm text-gray-600">Referral Code</p>
                          <p className="font-medium text-gray-900 font-mono">
                            {selectedUser.referralCode}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowModal(false)}
                  className="btn-outline"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}