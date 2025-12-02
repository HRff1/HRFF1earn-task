'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import toast from 'react-hot-toast';
import { 
  ClipboardDocumentListIcon, 
  CurrencyDollarIcon, 
  ClockIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

export default function AdminTasks() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedTask, setSelectedTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'app_install',
    type: 'simple',
    difficulty: 'easy',
    reward: '',
    instructions: '',
    requirements: '',
    proofType: 'image',
    proofInstructions: '',
    exampleProof: '',
    estimatedTime: '',
    maxSubmissions: 100,
    deadline: '',
    tags: '',
    priority: 'medium'
  });

  const categories = [
    { value: 'app_install', label: 'App Install' },
    { value: 'signup', label: 'Sign Up' },
    { value: 'survey', label: 'Survey' },
    { value: 'social_media', label: 'Social Media' },
    { value: 'content_creation', label: 'Content Creation' },
    { value: 'other', label: 'Other' }
  ];

  const types = [
    { value: 'simple', label: 'Simple' },
    { value: 'complex', label: 'Complex' },
    { value: 'premium', label: 'Premium' }
  ];

  const difficulties = [
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' }
  ];

  const proofTypes = [
    { value: 'image', label: 'Image Only' },
    { value: 'text', label: 'Text Only' },
    { value: 'both', label: 'Both Image & Text' }
  ];

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'admin') {
      router.push('/dashboard');
    } else if (user && user.role === 'admin') {
      fetchTasks();
    }
  }, [user, loading, router]);

  const fetchTasks = async () => {
    try {
      setLoadingTasks(true);
      const response = await api.get('/tasks?limit=100');
      if (response.data.success) {
        setTasks(response.data.tasks);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to fetch tasks');
    } finally {
      setLoadingTasks(false);
    }
  };

  const handleCreateTask = () => {
    setModalMode('create');
    setSelectedTask(null);
    setFormData({
      title: '',
      description: '',
      category: 'app_install',
      type: 'simple',
      difficulty: 'easy',
      reward: '',
      instructions: '',
      requirements: '',
      proofType: 'image',
      proofInstructions: '',
      exampleProof: '',
      estimatedTime: '',
      maxSubmissions: 100,
      deadline: '',
      tags: '',
      priority: 'medium'
    });
    setShowModal(true);
  };

  const handleEditTask = (task) => {
    setModalMode('edit');
    setSelectedTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      category: task.category,
      type: task.type,
      difficulty: task.difficulty,
      reward: task.reward,
      instructions: task.instructions,
      requirements: task.requirements,
      proofType: task.proofType,
      proofInstructions: task.proofInstructions,
      exampleProof: task.exampleProof || '',
      estimatedTime: task.estimatedTime,
      maxSubmissions: task.maxSubmissions,
      deadline: task.deadline ? task.deadline.split('T')[0] : '',
      tags: task.tags ? task.tags.join(', ') : '',
      priority: task.priority
    });
    setShowModal(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const response = await api.delete(`/tasks/${taskId}`);
        if (response.data.success) {
          toast.success('Task deleted successfully');
          fetchTasks();
        }
      } catch (error) {
        toast.error('Failed to delete task');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const taskData = {
        ...formData,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
        deadline: formData.deadline || undefined
      };

      let response;
      if (modalMode === 'create') {
        response = await api.post('/tasks', taskData);
      } else {
        response = await api.put(`/tasks/${selectedTask._id}`, taskData);
      }

      if (response.data.success) {
        toast.success(`Task ${modalMode === 'create' ? 'created' : 'updated'} successfully`);
        setShowModal(false);
        fetchTasks();
      }
    } catch (error) {
      toast.error(`Failed to ${modalMode} task`);
    }
  };

  const handleToggleActive = async (task) => {
    try {
      const response = await api.put(`/tasks/${task._id}`, {
        isActive: !task.isActive
      });
      if (response.data.success) {
        toast.success(`Task ${task.isActive ? 'deactivated' : 'activated'} successfully`);
        fetchTasks();
      }
    } catch (error) {
      toast.error('Failed to update task status');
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

  if (loading) {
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
          <h1 className="text-2xl font-bold text-gray-900">Manage Tasks</h1>
          <p className="text-gray-600 mt-1">Create, edit, and manage tasks for users</p>
        </div>
        <button
          onClick={handleCreateTask}
          className="btn-primary mt-4 sm:mt-0 flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Create Task
        </button>
      </div>

      {/* Tasks List */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">All Tasks</h2>
          <span className="text-sm text-gray-600">
            {tasks.length} task{tasks.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loadingTasks ? (
          <div className="flex justify-center items-center py-12">
            <div className="spinner"></div>
          </div>
        ) : tasks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Task
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reward
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submissions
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
                {tasks.map((task) => (
                  <tr key={task._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-lg mr-2">{getCategoryIcon(task.category)}</span>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{task.title}</div>
                          <div className="text-sm text-gray-500">{task.estimatedTime}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col space-y-1">
                        <span className="text-xs font-medium text-gray-500 uppercase">
                          {task.category.replace('_', ' ')}
                        </span>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(task.difficulty)}`}>
                          {task.difficulty}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-success-600">₹{task.reward}</div>
                      <div className="text-xs text-gray-500">{task.type}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {task.currentSubmissions}/{task.maxSubmissions}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleActive(task)}
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium cursor-pointer ${
                          task.isActive ? 'bg-success-100 text-success-800' : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {task.isActive ? (
                          <CheckCircleIcon className="w-3 h-3 mr-1" />
                        ) : (
                          <XCircleIcon className="w-3 h-3 mr-1" />
                        )}
                        {task.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditTask(task)}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          className="text-error-600 hover:text-error-900"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                        <a
                          href={`/tasks/${task._id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-600 hover:text-gray-900"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </a>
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
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
            <p className="text-gray-600 mb-4">Create your first task to get started.</p>
            <button
              onClick={handleCreateTask}
              className="btn-primary"
            >
              Create Task
            </button>
          </div>
        )}
      </div>

      {/* Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  {modalMode === 'create' ? 'Create New Task' : 'Edit Task'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="form-input"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="form-input"
                    >
                      {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="form-input"
                    >
                      {types.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                      className="form-input"
                    >
                      {difficulties.map(diff => (
                        <option key={diff.value} value={diff.value}>{diff.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reward (₹)</label>
                    <input
                      type="number"
                      value={formData.reward}
                      onChange={(e) => setFormData({ ...formData, reward: e.target.value })}
                      className="form-input"
                      required
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Time</label>
                    <input
                      type="text"
                      value={formData.estimatedTime}
                      onChange={(e) => setFormData({ ...formData, estimatedTime: e.target.value })}
                      className="form-input"
                      placeholder="e.g., 5 minutes"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Submissions</label>
                    <input
                      type="number"
                      value={formData.maxSubmissions}
                      onChange={(e) => setFormData({ ...formData, maxSubmissions: e.target.value })}
                      className="form-input"
                      required
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Proof Type</label>
                    <select
                      value={formData.proofType}
                      onChange={(e) => setFormData({ ...formData, proofType: e.target.value })}
                      className="form-input"
                    >
                      {proofTypes.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="form-input"
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                  <textarea
                    value={formData.instructions}
                    onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                    className="form-input"
                    rows={4}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Requirements</label>
                  <textarea
                    value={formData.requirements}
                    onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                    className="form-input"
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Proof Instructions</label>
                  <textarea
                    value={formData.proofInstructions}
                    onChange={(e) => setFormData({ ...formData, proofInstructions: e.target.value })}
                    className="form-input"
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Example Proof (Optional)</label>
                  <textarea
                    value={formData.exampleProof}
                    onChange={(e) => setFormData({ ...formData, exampleProof: e.target.value })}
                    className="form-input"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Deadline (Optional)</label>
                    <input
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tags (Optional)</label>
                    <input
                      type="text"
                      value={formData.tags}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      className="form-input"
                      placeholder="tag1, tag2, tag3"
                    />
                  </div>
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
                    className="btn-primary"
                  >
                    {modalMode === 'create' ? 'Create Task' : 'Update Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}