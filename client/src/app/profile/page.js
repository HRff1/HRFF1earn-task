'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { 
  UserIcon, 
  PencilIcon,
  LockClosedIcon,
  CurrencyDollarIcon,
  ClipboardDocumentListIcon,
  CheckCircleIcon,
  ClockIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';

export default function Profile() {
  const { user, loading, updateProfile } = useAuth();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    profile: {
      address: '',
      city: '',
      state: '',
      pincode: '',
      upiId: '',
      bankDetails: {
        accountNumber: '',
        ifscCode: '',
        accountHolderName: ''
      }
    }
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        profile: {
          address: user.profile?.address || '',
          city: user.profile?.city || '',
          state: user.profile?.state || '',
          pincode: user.profile?.pincode || '',
          upiId: user.profile?.upiId || '',
          bankDetails: {
            accountNumber: user.profile?.bankDetails?.accountNumber || '',
            ifscCode: user.profile?.bankDetails?.ifscCode || '',
            accountHolderName: user.profile?.bankDetails?.accountHolderName || ''
          }
        }
      });
    }
  }, [user, loading, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await updateProfile(formData);
    if (result.success) {
      setIsEditing(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('profile.')) {
      const profileField = name.replace('profile.', '');
      setFormData(prev => ({
        ...prev,
        profile: {
          ...prev.profile,
          [profileField]: value
        }
      }));
    } else if (name.startsWith('bank.')) {
      const bankField = name.replace('bank.', '');
      setFormData(prev => ({
        ...prev,
        profile: {
          ...prev.profile,
          bankDetails: {
            ...prev.profile.bankDetails,
            [bankField]: value
          }
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  if (loading) {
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
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <UserIcon className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-gray-600">{user.email}</p>
              <p className="text-sm text-gray-500">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="btn-outline flex items-center"
          >
            <PencilIcon className="w-4 h-4 mr-2" />
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {/* Profile Form */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!isEditing}
                className="form-input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!isEditing}
                className="form-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                type="text"
                name="profile.address"
                value={formData.profile.address}
                onChange={handleChange}
                disabled={!isEditing}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                type="text"
                name="profile.city"
                value={formData.profile.city}
                onChange={handleChange}
                disabled={!isEditing}
                className="form-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input
                type="text"
                name="profile.state"
                value={formData.profile.state}
                onChange={handleChange}
                disabled={!isEditing}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label>
              <input
                type="text"
                name="profile.pincode"
                value={formData.profile.pincode}
                onChange={handleChange}
                disabled={!isEditing}
                className="form-input"
              />
            </div>
          </div>

          {isEditing && (
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
              >
                Save Changes
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Payment Details */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Details</h2>
        <p className="text-sm text-gray-600 mb-4">
          Add your payment information for withdrawals. This information will be used when you request withdrawals.
        </p>
        
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
            <input
              type="text"
              name="profile.upiId"
              value={formData.profile.upiId}
              onChange={handleChange}
              disabled={!isEditing}
              className="form-input"
              placeholder="yourname@bank"
            />
            <p className="text-xs text-gray-500 mt-1">Format: yourname@bank or phonenumber@bank</p>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-md font-medium text-gray-900 mb-3">Bank Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                <input
                  type="text"
                  name="bank.accountNumber"
                  value={formData.profile.bankDetails.accountNumber}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="form-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">IFSC Code</label>
                <input
                  type="text"
                  name="bank.ifscCode"
                  value={formData.profile.bankDetails.ifscCode}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="form-input"
                  placeholder="SBIN0001234"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Account Holder Name</label>
                <input
                  type="text"
                  name="bank.accountHolderName"
                  value={formData.profile.bankDetails.accountHolderName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="form-input"
                />
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
              >
                Save Payment Details
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Account Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card text-center">
          <CurrencyDollarIcon className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">₹{user.wallet?.balance?.toFixed(2)}</p>
          <p className="text-sm text-gray-600">Available Balance</p>
        </div>
        <div className="card text-center">
          <ClipboardDocumentListIcon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{user.stats?.tasksCompleted || 0}</p>
          <p className="text-sm text-gray-600">Tasks Completed</p>
        </div>
        <div className="card text-center">
          <CheckCircleIcon className="w-8 h-8 text-success-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">₹{user.wallet?.totalEarned?.toFixed(2)}</p>
          <p className="text-sm text-gray-600">Total Earned</p>
        </div>
        <div className="card text-center">
          <UserGroupIcon className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">₹{user.stats?.referralEarnings?.toFixed(2)}</p>
          <p className="text-sm text-gray-600">Referral Earnings</p>
        </div>
      </div>

      {/* Referral Info */}
      {user.role === 'user' && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Referral Program</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Referral Code</label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={user.referralCode}
                  readOnly
                  className="form-input bg-gray-50 font-mono"
                />
                <button
                  onClick={() => navigator.clipboard.writeText(user.referralCode)}
                  className="btn-outline text-sm"
                >
                  Copy
                </button>
              </div>
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-blue-700">
                Share your referral code with friends and earn 10% of their task earnings for lifetime!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}