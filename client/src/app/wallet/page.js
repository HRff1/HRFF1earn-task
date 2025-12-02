'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import { 
  CurrencyDollarIcon, 
  ArrowTrendingUpIcon, 
  ArrowDownIcon,
  BanknotesIcon,
  CreditCardIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

export default function Wallet() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [walletData, setWalletData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawForm, setWithdrawForm] = useState({
    amount: '',
    method: 'upi',
    upiId: '',
    bankDetails: {
      accountNumber: '',
      ifscCode: '',
      accountHolderName: ''
    }
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      fetchWalletData();
    }
  }, [user, loading, router]);

  const fetchWalletData = async () => {
    try {
      const [balanceRes, transactionsRes, withdrawalsRes] = await Promise.all([
        api.get('/wallet/balance'),
        api.get('/wallet/transactions'),
        api.get('/wallet/withdrawals')
      ]);

      if (balanceRes.data.success) {
        setWalletData(balanceRes.data);
      }

      if (transactionsRes.data.success) {
        setTransactions(transactionsRes.data.transactions);
      }

      if (withdrawalsRes.data.success) {
        setWithdrawals(withdrawalsRes.data.withdrawals);
      }
    } catch (error) {
      console.error('Error fetching wallet data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    
    if (!withdrawForm.amount || parseFloat(withdrawForm.amount) < 10) {
      alert('Minimum withdrawal amount is ₹10');
      return;
    }

    if (withdrawForm.method === 'upi' && !withdrawForm.upiId) {
      alert('UPI ID is required for UPI withdrawal');
      return;
    }

    if (withdrawForm.method === 'bank_transfer') {
      const { accountNumber, ifscCode, accountHolderName } = withdrawForm.bankDetails;
      if (!accountNumber || !ifscCode || !accountHolderName) {
        alert('All bank details are required for bank transfer');
        return;
      }
    }

    try {
      const response = await api.post('/wallet/withdraw', withdrawForm);
      if (response.data.success) {
        alert('Withdrawal request submitted successfully!');
        setShowWithdrawModal(false);
        setWithdrawForm({
          amount: '',
          method: 'upi',
          upiId: '',
          bankDetails: {
            accountNumber: '',
            ifscCode: '',
            accountHolderName: ''
          }
        });
        fetchWalletData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Withdrawal failed');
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

  const getTransactionTypeIcon = (type) => {
    return type === 'credit' ? (
      <ArrowTrendingUpIcon className="w-5 h-5 text-success-600" />
    ) : (
      <ArrowDownIcon className="w-5 h-5 text-error-600" />
    );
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Wallet</h1>
          <p className="text-gray-600 mt-1">Manage your earnings and withdrawals</p>
        </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100">
              <CurrencyDollarIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Available Balance</p>
              <p className="text-2xl font-bold text-gray-900">₹{walletData?.balance?.toFixed(2) || '0.00'}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100">
              <ArrowTrendingUpIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Earned</p>
              <p className="text-2xl font-bold text-gray-900">₹{walletData?.totalEarned?.toFixed(2) || '0.00'}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100">
              <BanknotesIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Withdrawn</p>
              <p className="text-2xl font-bold text-gray-900">₹{walletData?.totalWithdrawn?.toFixed(2) || '0.00'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'transactions', label: 'Transactions' },
            { key: 'withdrawals', label: 'Withdrawals' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => setShowWithdrawModal(true)}
                disabled={walletData?.balance < 10}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <BanknotesIcon className="w-5 h-5 mr-2" />
                Withdraw Money
              </button>
              <button
                onClick={() => setActiveTab('transactions')}
                className="btn-outline flex items-center justify-center"
              >
                <CreditCardIcon className="w-5 h-5 mr-2" />
                View Transactions
              </button>
            </div>
            {walletData?.balance < 10 && (
              <p className="text-sm text-gray-600 mt-2">
                Minimum withdrawal amount is ₹10
              </p>
            )}
          </div>

          {/* Recent Activity */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
            {transactions.length > 0 ? (
              <div className="space-y-3">
                {transactions.slice(0, 5).map((transaction) => (
                  <div key={transaction._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      {getTransactionTypeIcon(transaction.type)}
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(transaction.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-medium ${
                        transaction.type === 'credit' ? 'text-success-600' : 'text-error-600'
                      }`}>
                        {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Balance: ₹{transaction.balanceAfter.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No transactions yet</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Transaction History</h2>
          {transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div key={transaction._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center">
                    {getTransactionTypeIcon(transaction.type)}
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(transaction.createdAt).toLocaleDateString()} • {transaction.category}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${
                      transaction.type === 'credit' ? 'text-success-600' : 'text-error-600'
                    }`}>
                      {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">
                      Balance: ₹{transaction.balanceAfter.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No transactions yet</p>
          )}
        </div>
      )}

      {activeTab === 'withdrawals' && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Withdrawal History</h2>
          {withdrawals.length > 0 ? (
            <div className="space-y-3">
              {withdrawals.map((withdrawal) => (
                <div key={withdrawal._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center">
                    <BanknotesIcon className="w-5 h-5 text-gray-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">
                        Withdrawal via {withdrawal.method === 'upi' ? 'UPI' : 'Bank Transfer'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(withdrawal.createdAt).toLocaleDateString()}
                      </p>
                      {withdrawal.status === 'failed' && withdrawal.failureReason && (
                        <p className="text-xs text-error-600 mt-1">
                          Reason: {withdrawal.failureReason}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">₹{withdrawal.amount.toFixed(2)}</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(withdrawal.status)}`}>
                      {withdrawal.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No withdrawals yet</p>
          )}
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Withdraw Money</h3>
            
            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min="10"
                  max={walletData?.balance || 0}
                  step="0.01"
                  value={withdrawForm.amount}
                  onChange={(e) => setWithdrawForm(prev => ({ ...prev, amount: e.target.value }))}
                  className="form-input"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Available: ₹{walletData?.balance?.toFixed(2)} • Minimum: ₹10
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Withdrawal Method
                </label>
                <select
                  value={withdrawForm.method}
                  onChange={(e) => setWithdrawForm(prev => ({ ...prev, method: e.target.value }))}
                  className="form-input"
                >
                  <option value="upi">UPI</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>

              {withdrawForm.method === 'upi' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    UPI ID
                  </label>
                  <input
                    type="text"
                    value={withdrawForm.upiId}
                    onChange={(e) => setWithdrawForm(prev => ({ ...prev, upiId: e.target.value }))}
                    className="form-input"
                    placeholder="yourname@bank"
                    required
                  />
                </div>
              )}

              {withdrawForm.method === 'bank_transfer' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Account Number
                    </label>
                    <input
                      type="text"
                      value={withdrawForm.bankDetails.accountNumber}
                      onChange={(e) => setWithdrawForm(prev => ({
                        ...prev,
                        bankDetails: { ...prev.bankDetails, accountNumber: e.target.value }
                      }))}
                      className="form-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      value={withdrawForm.bankDetails.ifscCode}
                      onChange={(e) => setWithdrawForm(prev => ({
                        ...prev,
                        bankDetails: { ...prev.bankDetails, ifscCode: e.target.value }
                      }))}
                      className="form-input"
                      placeholder="SBIN0001234"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Account Holder Name
                    </label>
                    <input
                      type="text"
                      value={withdrawForm.bankDetails.accountHolderName}
                      onChange={(e) => setWithdrawForm(prev => ({
                        ...prev,
                        bankDetails: { ...prev.bankDetails, accountHolderName: e.target.value }
                      }))}
                      className="form-input"
                      required
                    />
                  </div>
                </>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  Request Withdrawal
                </button>
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}