'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { 
  CurrencyDollarIcon, 
  ClipboardDocumentListIcon, 
  UserGroupIcon,
  CheckCircleIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  const features = [
    {
      icon: ClipboardDocumentListIcon,
      title: 'Simple Tasks',
      description: 'Complete easy tasks like app installs, signups, and surveys to earn money.'
    },
    {
      icon: CurrencyDollarIcon,
      title: 'Real Money',
      description: 'Earn real INR that you can withdraw to your bank account or UPI.'
    },
    {
      icon: UserGroupIcon,
      title: 'Refer & Earn',
      description: 'Invite friends and earn 10% of their task earnings for lifetime.'
    },
    {
      icon: CheckCircleIcon,
      title: 'Instant Approval',
      description: 'Get your task submissions approved within 24 hours.'
    }
  ];

  const stats = [
    { label: 'Active Users', value: '50K+', icon: UserGroupIcon },
    { label: 'Tasks Completed', value: '1M+', icon: ClipboardDocumentListIcon },
    { label: 'Total Paid Out', value: '₹50L+', icon: CurrencyDollarIcon },
    { label: 'Success Rate', value: '98%', icon: CheckCircleIcon }
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
            Earn Money by 
            <span className="text-primary-600">Completing Tasks</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Join thousands of users earning real money by completing simple tasks. 
            No investment required - just your time and effort.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="btn-primary text-lg px-8 py-3"
          >
            Start Earning Now
          </Link>
          <Link
            href="/login"
            className="btn-outline text-lg px-8 py-3"
          >
            Sign In
          </Link>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="card text-center">
            <stat.icon className="w-8 h-8 text-primary-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-sm text-gray-600">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* Features Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-gray-900">Why Choose TaskEarn?</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We provide a legitimate platform for anyone to earn money online through micro-tasks.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <div key={feature.title} className="card space-y-4">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <feature.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{feature.title}</h3>
              <p className="text-gray-600 text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Getting started is simple and takes less than 5 minutes.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto">
              1
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Sign Up</h3>
            <p className="text-gray-600">
              Create your free account in seconds. No investment required.
            </p>
          </div>
          
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto">
              2
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Complete Tasks</h3>
            <p className="text-gray-600">
              Choose from hundreds of available tasks and complete them as per instructions.
            </p>
          </div>
          
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto">
              3
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Get Paid</h3>
            <p className="text-gray-600">
              Withdraw your earnings to your bank account or UPI instantly.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="card text-center space-y-6">
        <div className="space-y-4">
          <h2 className="text-3xl font-bold text-gray-900">Ready to Start Earning?</h2>
          <p className="text-lg text-gray-600">
            Join TaskEarn today and start making money from your smartphone.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="btn-primary text-lg px-8 py-3"
          >
            Create Free Account
          </Link>
          <Link
            href="/tasks"
            className="btn-outline text-lg px-8 py-3"
          >
            Browse Tasks
          </Link>
        </div>
      </section>
    </div>
  );
}