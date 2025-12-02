'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/axios';
import toast from 'react-hot-toast';
import { 
  ClipboardDocumentListIcon, 
  CurrencyDollarIcon, 
  ClockIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  PhotoIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { useDropzone } from 'react-dropzone';

export default function TaskDetail() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const [task, setTask] = useState(null);
  const [loadingTask, setLoadingTask] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [formData, setFormData] = useState({
    proofText: '',
    proofImages: []
  });

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    maxFiles: 5,
    maxSize: 5 * 1024 * 1024, // 5MB
    onDrop: (acceptedFiles) => {
      setFormData(prev => ({
        ...prev,
        proofImages: acceptedFiles
      }));
    }
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && params.id) {
      fetchTaskDetail();
    }
  }, [user, loading, router, params.id]);

  const fetchTaskDetail = async () => {
    try {
      setLoadingTask(true);
      const response = await api.get(`/tasks/${params.id}`);
      if (response.data.success) {
        setTask(response.data.task);
        setHasSubmitted(response.data.hasSubmitted);
        setSubmissionStatus(response.data.submissionStatus);
      }
    } catch (error) {
      console.error('Error fetching task detail:', error);
      toast.error('Failed to load task details');
    } finally {
      setLoadingTask(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (submitting) return;

    // Validation
    if (task.proofType === 'text' && !formData.proofText.trim()) {
      toast.error('Proof text is required for this task');
      return;
    }

    if (task.proofType === 'image' && formData.proofImages.length === 0) {
      toast.error('At least one proof image is required for this task');
      return;
    }

    if (task.proofType === 'both' && (!formData.proofText.trim() || formData.proofImages.length === 0)) {
      toast.error('Both proof text and images are required for this task');
      return;
    }

    setSubmitting(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('task', params.id);
      formDataToSend.append('proofText', formData.proofText);
      
      formData.proofImages.forEach((image, index) => {
        formDataToSend.append('proofImages', image);
      });

      const response = await api.post('/submissions', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        toast.success('Task submitted successfully! It will be reviewed within 24 hours.');
        setHasSubmitted(true);
        setSubmissionStatus('pending');
        // Reset form
        setFormData({ proofText: '', proofImages: [] });
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit task';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'text-success-600 bg-success-100';
      case 'medium': return 'text-warning-600 bg-warning-100';
      case 'hard': return 'text-error-600 bg-error-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'app_install': return '📱';
      case 'signup': return '👤';
      case 'survey': return '📋';
      case 'social_media': return '📱';
      case 'content_creation': return '✍️';
      default: return '📝';
    }
  };

  if (loading || loadingTask) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user || !task) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="text-primary-600 hover:text-primary-500 text-sm font-medium"
      >
        ← Back to Tasks
      </button>

      {/* Task Header */}
      <div className="card">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-3">
              <span className="text-2xl">{getCategoryIcon(task.category)}</span>
              <span className="text-sm font-medium text-gray-500 uppercase">
                {task.category.replace('_', ' ')}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(task.difficulty)}`}>
                {task.difficulty}
              </span>
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-600">
                {task.type}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{task.title}</h1>
            <p className="text-gray-600">{task.description}</p>
          </div>
          <div className="text-right ml-6">
            <p className="text-3xl font-bold text-success-600">₹{task.reward}</p>
            <div className="flex items-center text-sm text-gray-500 mt-1">
              <ClockIcon className="w-4 h-4 mr-1" />
              <span>{task.estimatedTime}</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {task.currentSubmissions}/{task.maxSubmissions} completed
            </p>
          </div>
        </div>

        {/* Task Status */}
        {hasSubmitted && (
          <div className="mb-4 p-4 rounded-lg bg-blue-50 border border-blue-200">
            <div className="flex items-center">
              <InformationCircleIcon className="w-5 h-5 text-blue-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-blue-800">
                  You have already submitted this task
                </p>
                <p className="text-xs text-blue-600">
                  Status: <span className="font-medium capitalize">{submissionStatus}</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Task Instructions */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center">
              <ClipboardDocumentListIcon className="w-5 h-5 mr-2" />
              Instructions
            </h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-700 whitespace-pre-line">{task.instructions}</p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Requirements</h3>
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-gray-700 whitespace-pre-line">{task.requirements}</p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Proof Instructions</h3>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-gray-700 whitespace-pre-line">{task.proofInstructions}</p>
            </div>
          </div>

          {task.exampleProof && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Example Proof</h3>
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-gray-700 whitespace-pre-line">{task.exampleProof}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Submission Form */}
      {!hasSubmitted && task.isActive && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <CheckCircleIcon className="w-5 h-5 mr-2" />
            Submit Your Work
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Proof Text */}
            {(task.proofType === 'text' || task.proofType === 'both') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Proof Text {task.proofType === 'both' && '(Required)'}
                </label>
                <textarea
                  value={formData.proofText}
                  onChange={(e) => setFormData(prev => ({ ...prev, proofText: e.target.value }))}
                  rows={4}
                  className="form-input"
                  placeholder="Enter your proof text here..."
                  disabled={submitting}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Provide detailed information about what you completed
                </p>
              </div>
            )}

            {/* Proof Images */}
            {(task.proofType === 'image' || task.proofType === 'both') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Proof Images {task.proofType === 'both' && '(Required)'}
                </label>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                    isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input {...getInputProps()} disabled={submitting} />
                  <PhotoIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-sm text-gray-600">
                    {isDragActive
                      ? 'Drop the images here...'
                      : 'Drag & drop images here, or click to select'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Up to 5 images, max 5MB each
                  </p>
                </div>

                {/* Selected Files */}
                {formData.proofImages.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Selected Images:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {formData.proofImages.map((file, index) => (
                        <div key={index} className="relative">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Proof ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                proofImages: prev.proofImages.filter((_, i) => i !== index)
                              }));
                            }}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                            disabled={submitting}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary flex-1 flex items-center justify-center"
              >
                {submitting ? (
                  <>
                    <div className="spinner mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircleIcon className="w-4 h-4 mr-2" />
                    Submit Task
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => router.push('/tasks')}
                className="btn-outline"
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {!task.isActive && (
        <div className="card text-center">
          <InformationCircleIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Task Not Available</h3>
          <p className="text-gray-600">This task is no longer available for submissions.</p>
        </div>
      )}
    </div>
  );
}