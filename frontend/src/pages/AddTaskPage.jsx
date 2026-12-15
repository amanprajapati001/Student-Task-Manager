import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { taskAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { TASK_CATEGORIES, TASK_PRIORITIES, TASK_STATUSES } from '../components/TaskBadges';

const AddTaskPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Study',
    priority: 'Medium',
    dueDate: tomorrow,
    status: 'Pending',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.title.trim().length < 2) {
      setError('Task title must be at least 2 characters.');
      return;
    }

    if (!formData.dueDate) {
      setError('Please select a due date.');
      return;
    }

    setSubmitting(true);
    try {
      await taskAPI.create({
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
      });
      showToast('Task created successfully!');
      navigate('/tasks');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto" style={{ maxWidth: '760px' }}>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Add New Task</h1>
          <p className="text-muted small mb-0">Create a new academic, project, or personal task</p>
        </div>
        <Link to="/tasks" className="btn btn-light border btn-sm px-3 d-inline-flex align-items-center gap-1">
          <FiArrowLeft size={15} />
          Back to Tasks
        </Link>
      </div>

      <div className="saas-card p-4 p-md-5">
        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="task-title" className="form-label fw-medium small">
              Task Title <span className="text-danger">*</span>
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              className="form-control"
              placeholder="e.g., Complete Cloud Computing Lab Report"
              required
              minLength={2}
              maxLength={150}
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="task-description" className="form-label fw-medium small">
              Task Description
            </label>
            <textarea
              id="task-description"
              name="description"
              rows={4}
              className="form-control"
              placeholder="Add notes, submission instructions, or sub-goals..."
              maxLength={2000}
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label htmlFor="task-category" className="form-label fw-medium small">
                Category
              </label>
              <select
                id="task-category"
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleChange}
              >
                {TASK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-6">
              <label htmlFor="task-priority" className="form-label fw-medium small">
                Priority Level
              </label>
              <select
                id="task-priority"
                name="priority"
                className="form-select"
                value={formData.priority}
                onChange={handleChange}
              >
                {TASK_PRIORITIES.map((pri) => (
                  <option key={pri} value={pri}>
                    {pri}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label htmlFor="task-dueDate" className="form-label fw-medium small">
                Due Date <span className="text-danger">*</span>
              </label>
              <input
                id="task-dueDate"
                name="dueDate"
                type="date"
                className="form-control"
                required
                value={formData.dueDate}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="task-status" className="form-label fw-medium small">
                Status
              </label>
              <select
                id="task-status"
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                {TASK_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <Link to="/tasks" className="btn btn-light border px-4">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-indigo px-4 d-inline-flex align-items-center gap-2"
              disabled={submitting}
            >
              <FiSave size={16} />
              {submitting ? 'Saving Task...' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTaskPage;
