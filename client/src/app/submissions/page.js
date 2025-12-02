'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import Link from 'next/link';
import { 
  ClipboardDocumentListIcon, 
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  EyeIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

export default function Submissions() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      fetchSubmissions();
      fetchStats();
    }
  }, [user, loading, router, filter]);

  const fetchSubmissions = async () => {
    try {
      setLoadingSubmissions(true);
      const params = new URLSearchParams({
        status: filter,
        page: '1',
        limit: '50'
      });
      
      const response = await api.get(`/submissions?${params}`);
      if (response.data.success) {
        setSubmissions(response.data.submissions);
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/submissions/stats');
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-success-100 text-success-800';
      case 'pending':
        return 'bg-warning-100 text-warning-800';
      case 'rejected':
        return 'bg-error-100 text-error-800';
      case 'under_review':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircleIcon className="w-5 h-5" />;
      case 'pending':
        return <ClockIcon className="w-5 h-5" />;
      case 'rejected':
        return <XCircleIcon className="w-5 h-5" />;
      case 'under_review':
        return <InformationCircleIcon className="w-5 h-5" />;
      default:
        return <ClipboardDocumentListIcon className="w-5 h-5" />;
    }
  };

  const openSubmissionModal = (submission) => {
    setSelectedSubmission(submission);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedSubmission(null);
    setShowModal(false);
  };

  if (loading || loadingSubmissions) {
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
          <h1 className="text-2xl font-bold text-gray-900">My Submissions</h1>
          <p className="text-gray-600 mt-1">Track your task submissions and earnings</p>
        </div>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card text-center">
            <p className="text-2xl font-bold text-gray-900">{stats.totalSubmissions}</p>
            <p className="text-sm text-gray-600">Total</p>
          </div>
          {stats.statusBreakdown.map((item) => (
            <div key={item._id} className="card text-center">
              <p className="text-2xl font-bold text-gray-900">{item.count}</p>
              <p className="text-sm text-gray-600 capitalize">{item._id}</p>
            </div>
          ))}
          <div className="card text-center">
            <p className="text-2xl font-bold text-success-600">₹{stats.totalEarned?.toFixed(2) || '0.00'}</p>
            <p className="text-sm text-gray-600">Earned</p>
          </div>
        </div>
      )}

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
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Submissions List */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Submissions</h2>
        {submissions.length > 0 ? (
          <div className="space-y-4">
            {submissions.map((submission) => (
              <div key={submission._id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Link 
                        href={`/tasks/${submission.task._id}`}
                        className="text-lg font-semibold text-gray-900 hover:text-primary-600"
                      >
                        {submission.task.title}
                      </Link>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(submission.status)}`}>
                        {getStatusIcon(submission.status)}
                        <span className="ml-1 capitalize">{submission.status.replace('_', ' ')}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>Category: {submission.task.category.replace('_', ' ').toUpperCase()}</span>
                      <span>Reward: ₹{submission.reward}</span>
                      <span>Submitted: {new Date(submission.submittedAt).toLocaleDateString()}</span>
                    </div>
                    {submission.status === 'rejected' && submission.rejectionReason && (
                      <div className="mt-2 p-2 bg-red-50 rounded-md">
                        <p className="text-sm text-red-700">
                          <strong>Rejection Reason:</strong> {submission.rejectionReason}
                        </p>
                      </div>
                    )}
                    {submission.adminNotes && (
                      <div className="mt-2 p-2 bg-blue-50 rounded-md">
                        <p className="text-sm text-blue-700">
                          <strong>Admin Notes:</strong> {submission.adminNotes}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="ml-4">
                    <button
                      onClick={() => openSubmissionModal(submission)}
                      className="btn-outline text-sm flex items-center"
                    >
                      <EyeIcon className="w-4 h-4 mr-1" />
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <ClipboardDocumentListIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions yet</h3>
            <p className="text-gray-600 mb-4">Start completing tasks to see your submissions here.</p>
            <Link href="/tasks" className="btn-primary">
              Browse Tasks
            </Link>
          </div>
        )}
      </div>

      {/* Submission Detail Modal */}
      {showModal && selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Submission Details</h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700">Task</h4>
                  <Link 
                    href={`/tasks/${selectedSubmission.task._id}`}
                    className="text-primary-600 hover:text-primary-500"
                  >
                    {selectedSubmission.task.title}
                  </Link>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700">Status</h4>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedSubmission.status)}`}>
                    {getStatusIcon(selectedSubmission.status)}
                    <span className="ml-1 capitalize">{selectedSubmission.status.replace('_', ' ')}</span>
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700">Reward</h4>
                  <p className="text-lg font-semibold text-success-600">₹{selectedSubmission.reward}</p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700">Submitted</h4>
                  <p className="text-sm text-gray-600">
                    {new Date(selectedSubmission.submittedAt).toLocaleString()}
                  </p>
                </div>

                {selectedSubmission.reviewedAt && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700">Reviewed</h4>
                    <p className="text-sm text-gray-600">
                      {new Date(selectedSubmission.reviewedAt).toLocaleString()}
                    </p>
                  </div>
                )}

                {selectedSubmission.proofText && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700">Proof Text</h4>
                    <div className="bg-gray-50 rounded-md p-3 mt-1">
                      <p className="text-sm text-gray-700 whitespace-pre-line">
                        {selectedSubmission.proofText}
                      </p>
                    </div>
                  </div>
                )}

                {selectedSubmission.proofImages && selectedSubmission.proofImages.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700">Proof Images</h4>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {selectedSubmission.proofImages.map((image, index) => (
                        <img
                          key={index}
                          src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${image.url}`}
                          alt={`Proof ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {selectedSubmission.adminNotes && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700">Admin Notes</h4>
                    <div className="bg-blue-50 rounded-md p-3 mt-1">
                      <p className="text-sm text-blue-700">{selectedSubmission.adminNotes}</p>
                    </div>
                  </div>
                )}

                {selectedSubmission.rejectionReason && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700">Rejection Reason</h4>
                    <div className="bg-red-50 rounded-md p-3 mt-1">
                      <p className="text-sm text-red-700">{selectedSubmission.rejectionReason}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={closeModal}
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