'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import { 
  UserGroupIcon, 
  CurrencyDollarIcon, 
  GiftIcon,
  ClipboardIcon,
  CheckCircleIcon,
  ArrowTrendingUpIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

export default function Referrals() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [referrals, setReferrals] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      fetchReferrals();
      fetchStats();
    }
  }, [user, loading, router]);

  const fetchReferrals = async () => {
    try {
      const response = await api.get('/referrals');
      if (response.data.success) {
        setReferrals(response.data.referrals);
      }
    } catch (error) {
      console.error('Error fetching referrals:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/referrals/stats');
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching referral stats:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const copyReferralCode = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const copyReferralLink = () => {
    const referralLink = `${window.location.origin}/register?ref=${user?.referralCode}`;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
          <h1 className="text-2xl font-bold text-gray-900">Refer & Earn</h1>
          <p className="text-gray-600 mt-1">Invite friends and earn 10% of their task earnings</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <UserGroupIcon className="w-8 h-8 text-primary-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{stats?.totalReferrals || 0}</p>
          <p className="text-sm text-gray-600">Total Referrals</p>
        </div>
        <div className="card text-center">
          <CheckCircleIcon className="w-8 h-8 text-success-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{stats?.rewardedReferrals || 0}</p>
          <p className="text-sm text-gray-600">Rewarded</p>
        </div>
        <div className="card text-center">
          <ClockIcon className="w-8 h-8 text-warning-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">{stats?.pendingReferrals || 0}</p>
          <p className="text-sm text-gray-600">Pending</p>
        </div>
        <div className="card text-center">
          <CurrencyDollarIcon className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-900">₹{stats?.totalEarned?.toFixed(2) || '0.00'}</p>
          <p className="text-sm text-gray-600">Total Earned</p>
        </div>
      </div>

      {/* Referral Code Section */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Referral Code</h2>
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Referral Code</label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={user.referralCode}
                  readOnly
                  className="form-input bg-gray-50 font-mono"
                />
                <button
                  onClick={copyReferralCode}
                  className="btn-outline flex items-center"
                >
                  <ClipboardIcon className="w-4 h-4 mr-1" />
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Referral Link</label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={`${window.location.origin}/register?ref=${user.referralCode}`}
                readOnly
                className="form-input bg-gray-50 text-sm"
              />
              <button
                onClick={copyReferralLink}
                className="btn-outline flex items-center"
              >
                <ClipboardIcon className="w-4 h-4 mr-1" />
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* How it Works */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">How Referral Works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold text-primary-600">1</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Share Your Code</h3>
            <p className="text-sm text-gray-600">
              Share your unique referral code with friends and family
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold text-primary-600">2</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">They Join & Earn</h3>
            <p className="text-sm text-gray-600">
              Your referrals sign up and start completing tasks
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <span className="text-xl font-bold text-primary-600">3</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">You Earn 10%</h3>
            <p className="text-sm text-gray-600">
              Get 10% of their task earnings for lifetime
            </p>
          </div>
        </div>
      </div>

      {/* Referral History */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Referral History</h2>
          <span className="text-sm text-gray-600">
            {referrals.length} referral{referrals.length !== 1 ? 's' : ''}
          </span>
        </div>
        
        {referrals.length > 0 ? (
          <div className="space-y-3">
            {referrals.map((referral) => (
              <div key={referral._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <UserGroupIcon className="w-8 h-8 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{referral.referred.name}</p>
                    <p className="text-xs text-gray-600">{referral.referred.email}</p>
                    <p className="text-xs text-gray-500">
                      Joined: {new Date(referral.referred.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  {referral.isRewarded ? (
                    <div>
                      <p className="text-sm font-semibold text-success-600">₹{referral.reward.toFixed(2)}</p>
                      <p className="text-xs text-gray-500">Rewarded</p>
                      <p className="text-xs text-gray-500">
                        {new Date(referral.rewardedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm text-gray-500">Pending</p>
                      <p className="text-xs text-gray-400">No tasks completed yet</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <UserGroupIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No referrals yet</h3>
            <p className="text-gray-600 mb-4">Start sharing your referral code to earn rewards!</p>
            <button
              onClick={copyReferralCode}
              className="btn-primary"
            >
              Copy Referral Code
            </button>
          </div>
        )}
      </div>

      {/* Tips for Success */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Tips for Success</h2>
        <div className="space-y-3 text-sm text-gray-600">
          <div className="flex items-start space-x-2">
            <CheckCircleIcon className="w-4 h-4 text-success-600 mt-0.5 flex-shrink-0" />
            <p>Share your referral code on social media platforms</p>
          </div>
          <div className="flex items-start space-x-2">
            <CheckCircleIcon className="w-4 h-4 text-success-600 mt-0.5 flex-shrink-0" />
            <p>Tell friends about the earning opportunities on TaskEarn</p>
          </div>
          <div className="flex items-start space-x-2">
            <CheckCircleIcon className="w-4 h-4 text-success-600 mt-0.5 flex-shrink-0" />
            <p>Your referrals need to complete at least one task for you to earn rewards</p>
          </div>
          <div className="flex items-start space-x-2">
            <CheckCircleIcon className="w-4 h-4 text-success-600 mt-0.5 flex-shrink-0" />
            <p>Rewards are automatically credited when your referral completes their first task</p>
          </div>
        </div>
      </div>
    </div>
  );
}