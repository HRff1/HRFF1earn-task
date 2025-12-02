'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import toast from 'react-hot-toast';
import { 
  BanknotesIcon, 
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  UserIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

export default function AdminWithdrawals() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [withdrawals, setWithdrawals] = useState([]);
  const [loadingWithdrawals, setLoadingWithdrawals] = useState(true);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('pending');
  const [processForm, setProcessForm] = useState({
    status: 'completed',
    adminNotes: '',
    failureReason: '',
    transactionId: ''
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'admin') {
      router.push('/dashboard');
    } else if (user && user.role === 'admin') {
      fetchWithdrawals();
    }
  }, [user, loading, router, filter]);

  const fetchWithdrawals = async () => {
    try {
      setLoadingWithdrawals(true);
      const params = new URLSearchParams({
        status: filter,
        page: '1',
        limit: '50'
      });
      
      const response = await api.get(`/admin/withdrawals?${params}`);
      if (response.data.success) {
        setWithdrawals(response.data.withdrawals);
      }
    } catch (error) {
      console.error('Error fetching withdrawals:', error);
      toast.error('Failed to fetch withdrawals');
    } finally {
      setLoadingWithdrawals(false);
    }
  };

  const handleProcess = async (withdrawal) => {
    setSelectedWithdrawal(withdrawal);
    setProcessForm({
      status: 'completed',
      adminNotes: '',
      failureReason: '',
      transactionId: ''
    });
    setShowModal(true);
  };

  const handleSubmitProcess = async (e) => {
    e.preventDefault();
    
    if (processForm.status === 'failed' && !processForm.failureReason) {
      toast.error('Please provide a failure reason');
      return;
    }

    if (processForm.status === 'completed' && !processForm.transactionId) {
      toast.error('Please provide a transaction ID');
      return;
    }

    try {
      const response = await api.put(`/admin/withdrawals/${selectedWithdrawal._id}`, {
        status: processForm.status,
        adminNotes: processForm.adminNotes,
        failureReason: processForm.failureReason,
        transactionId: processForm.transactionId
      });

      if (response.data.success) {
        toast.success(`Withdrawal ${processForm.status} successfully`);
        setShowModal(false);
        fetchWithdrawals();
      }
    } catch (error) {
      toast.error('Failed to process withdrawal');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-success-100 text-success-800';
      case 'pending':
        return 'bg-warning-100 text-warning-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-error-100 text-error-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon className="w-5 h-5" />;
      case 'pending':
        return <ClockIcon className="w-5 h-5" />;
      case 'processing':
        return <InformationCircleIcon className="w-5 h-5" />;
      case 'failed':
        return <XCircleIcon className="w-5 h-5" />;
      default:
        return <BanknotesIcon className="w-5 h-5" />;
    }
  };

  if (loading || loadingWithdrawals) {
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
          <h1 className="text-2xl font-bold text-gray-900">Process Withdrawals</h1>
          <p className="text-gray-600 mt-1">Review and process user withdrawal requests</p>
        </div>
      </div>

      {/* Filter */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">Filter by status:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="form-input"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
          <span className="text-sm text-gray-600">
            {withdrawals.length} withdrawal{withdrawals.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Withdrawals List */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Withdrawal Requests</h2>
        {withdrawals.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Requested
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {withdrawals.map((withdrawal) => (
                  <tr key={withdrawal._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                          <UserIcon className="w-4 h-4 text-gray-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {withdrawal.user?.name || 'Unknown User'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {withdrawal.user?.email || 'No email'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">₹{withdrawal.amount}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {withdrawal.method === 'upi' ? 'UPI' : 'Bank Transfer'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {withdrawal.upiId || withdrawal.bankDetails?.accountNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(withdrawal.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(withdrawal.status)}`}>
                        {getStatusIcon(withdrawal.status)}
                        <span className="ml-1 capitalize">{withdrawal.status.replace('_', ' ')}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        {withdrawal.status === 'pending' || withdrawal.status === 'processing' ? (
                          <button
                            onClick={() => handleProcess(withdrawal)}
                            className="text-primary-600 hover:text-primary-900 flex items-center"
                          >
                            <CheckCircleIcon className="w-4 h-4 mr-1" />
                            Process
                          </button>
                        ) : withdrawal.status === 'completed' && withdrawal.transactionId ? (
                          <div className="text-xs text-gray-500">
                            Txn: {withdrawal.transactionId}
                          </div>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <BanknotesIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No withdrawals found</h3>
            <p className="text-gray-600">
              {filter === 'pending' ? 'No pending withdrawal requests.' : 'No withdrawals match your filter.'}
            </p>
          </div>
        )}
      </div>

      {/* Process Modal */}
      {showModal && selectedWithdrawal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Process Withdrawal</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Withdrawal Details */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">User Details</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="font-medium text-gray-900">{selectedWithdrawal.user?.name}</p>
                      <p className="text-sm text-gray-600">{selectedWithdrawal.user?.email}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Requested: {new Date(selectedWithdrawal.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Withdrawal Details</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="font-medium text-gray-900">Amount: ₹{selectedWithdrawal.amount}</p>
                      <p className="text-sm text-gray-600">Method: {selectedWithdrawal.method === 'upi' ? 'UPI' : 'Bank Transfer'}</p>
                      {selectedWithdrawal.method === 'upi' ? (
                        <p className="text-sm text-gray-600">UPI ID: {selectedWithdrawal.upiId}</p>
                      ) : (
                        <div className="mt-2">
                          <p className="text-sm text-gray-600">Account: {selectedWithdrawal.bankDetails?.accountNumber}</p>
                          <p className="text-sm text-gray-600">IFSC: {selectedWithdrawal.bankDetails?.ifscCode}</p>
                          <p className="text-sm text-gray-600">Name: {selectedWithdrawal.bankDetails?.accountHolderName}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Process Form */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Process Withdrawal</h4>
                  <form onSubmit={handleSubmitProcess} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <select
                        value={processForm.status}
                        onChange={(e) => setProcessForm({ ...processForm, status: e.target.value })}
                        className="form-input"
                      >
                        <option value="completed">Complete</option>
                        <option value="failed">Fail</option>
                      </select>
                    </div>

                    {processForm.status === 'completed' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Transaction ID <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={processForm.transactionId}
                          onChange={(e) => setProcessForm({ ...processForm, transactionId: e.target.value })}
                          className="form-input"
                          placeholder="Enter payment transaction ID"
                          required
                        />
                      </div>
                    )}

                    {processForm.status === 'failed' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Failure Reason <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          value={processForm.failureReason}
                          onChange={(e) => setProcessForm({ ...processForm, failureReason: e.target.value })}
                          className="form-input"
                          rows={3}
                          placeholder="Explain why this withdrawal failed..."
                          required
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Admin Notes (Optional)</label>
                      <textarea
                        value={processForm.adminNotes}
                        onChange={(e) => setProcessForm({ ...processForm, adminNotes: e.target.value })}
                        className="form-input"
                        rows={3}
                        placeholder="Add any additional notes..."
                      />
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setShowModal(false)}
                        className="btn-outline"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className={`btn-${processForm.status === 'completed' ? 'success' : 'error'}`}
                      >
                        {processForm.status === 'completed' ? 'Complete' : 'Fail'} Withdrawal
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}