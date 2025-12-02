'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import toast from 'react-hot-toast';
import { 
  ClipboardDocumentListIcon, 
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  InformationCircleIcon,
  ClockIcon,
  UserIcon
} from '@heroicons/react/24/outline';

export default function AdminSubmissions() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('pending');
  const [reviewForm, setReviewForm] = useState({
    status: 'approved',
    adminNotes: '',
    rejectionReason: ''
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'admin') {
      router.push('/dashboard');
    } else if (user && user.role === 'admin') {
      fetchSubmissions();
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
      
      const response = await api.get(`/submissions/admin?${params}`);
      if (response.data.success) {
        setSubmissions(response.data.submissions);
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
      toast.error('Failed to fetch submissions');
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const handleReview = async (submission) => {
    setSelectedSubmission(submission);
    setReviewForm({
      status: 'approved',
      adminNotes: '',
      rejectionReason: ''
    });
    setShowModal(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    if (reviewForm.status === 'rejected' && !reviewForm.rejectionReason) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      const response = await api.put(`/submissions/${selectedSubmission._id}/review`, {
        status: reviewForm.status,
        adminNotes: reviewForm.adminNotes,
        rejectionReason: reviewForm.rejectionReason
      });

      if (response.data.success) {
        toast.success(`Submission ${reviewForm.status} successfully`);
        setShowModal(false);
        fetchSubmissions();
      }
    } catch (error) {
      toast.error('Failed to review submission');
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

  if (loading || loadingSubmissions) {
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
          <h1 className="text-2xl font-bold text-gray-900">Review Submissions</h1>
          <p className="text-gray-600 mt-1">Review and approve user task submissions</p>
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
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <span className="text-sm text-gray-600">
            {submissions.length} submission{submissions.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Submissions List */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Submissions</h2>
        {submissions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Task
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reward
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submitted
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
                {submissions.map((submission) => (
                  <tr key={submission._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {submission.task?.title || 'Unknown Task'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {submission.task?.category?.replace('_', ' ').toUpperCase()}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                          <UserIcon className="w-4 h-4 text-gray-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {submission.user?.name || 'Unknown User'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {submission.user?.email || 'No email'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-success-600">
                        ₹{submission.reward}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(submission.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(submission.status)}`}>
                        {getStatusIcon(submission.status)}
                        <span className="ml-1 capitalize">{submission.status.replace('_', ' ')}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        {submission.status === 'pending' || submission.status === 'under_review' ? (
                          <button
                            onClick={() => handleReview(submission)}
                            className="text-primary-600 hover:text-primary-900 flex items-center"
                          >
                            <CheckCircleIcon className="w-4 h-4 mr-1" />
                            Review
                          </button>
                        ) : (
                          <button
                            onClick={() => handleReview(submission)}
                            className="text-gray-600 hover:text-gray-900 flex items-center"
                          >
                            <EyeIcon className="w-4 h-4 mr-1" />
                            View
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
            <ClipboardDocumentListIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions found</h3>
            <p className="text-gray-600">
              {filter === 'pending' ? 'No pending submissions to review.' : 'No submissions match your filter.'}
            </p>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {showModal && selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Review Submission</h3>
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
                {/* Submission Details */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Task Details</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="font-medium text-gray-900">{selectedSubmission.task?.title}</p>
                      <p className="text-sm text-gray-600">{selectedSubmission.task?.category?.replace('_', ' ').toUpperCase()}</p>
                      <p className="text-sm font-semibold text-success-600 mt-2">Reward: ₹{selectedSubmission.reward}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">User Details</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="font-medium text-gray-900">{selectedSubmission.user?.name}</p>
                      <p className="text-sm text-gray-600">{selectedSubmission.user?.email}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Submitted: {new Date(selectedSubmission.submittedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {selectedSubmission.proofText && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Proof Text</h4>
                      <div className="bg-gray-50 rounded-lg p-4 max-h-40 overflow-y-auto">
                        <p className="text-sm text-gray-700 whitespace-pre-line">
                          {selectedSubmission.proofText}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Proof Images */}
                <div className="space-y-4">
                  {selectedSubmission.proofImages && selectedSubmission.proofImages.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Proof Images</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {selectedSubmission.proofImages.map((image, index) => (
                          <img
                            key={index}
                            src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${image.url}`}
                            alt={`Proof ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg border cursor-pointer hover:opacity-75"
                            onClick={() => window.open(`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${image.url}`, '_blank')}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Review Form */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Review Decision</h4>
                    <form onSubmit={handleSubmitReview} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                          value={reviewForm.status}
                          onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
                          className="form-input"
                        >
                          <option value="approved">Approve</option>
                          <option value="rejected">Reject</option>
                        </select>
                      </div>

                      {reviewForm.status === 'rejected' && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Rejection Reason <span className="text-red-500">*</span>
                          </label>
                          <textarea
                            value={reviewForm.rejectionReason}
                            onChange={(e) => setReviewForm({ ...reviewForm, rejectionReason: e.target.value })}
                            className="form-input"
                            rows={3}
                            placeholder="Explain why this submission is being rejected..."
                            required
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Admin Notes (Optional)</label>
                        <textarea
                          value={reviewForm.adminNotes}
                          onChange={(e) => setReviewForm({ ...reviewForm, adminNotes: e.target.value })}
                          className="form-input"
                          rows={3}
                          placeholder="Add any additional notes or feedback..."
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
                          className={`btn-${reviewForm.status === 'approved' ? 'success' : 'error'}`}
                        >
                          {reviewForm.status === 'approved' ? 'Approve' : 'Reject'} Submission
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}