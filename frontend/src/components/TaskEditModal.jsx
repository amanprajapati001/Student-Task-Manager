import { useEffect, useId, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { TASK_CATEGORIES, TASK_PRIORITIES, TASK_STATUSES } from './TaskBadges';

const toDateInputValue = (dateVal) => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

const TaskEditModal = ({ open, task, onSave, onClose }) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Study',
    priority: 'Medium',
    status: 'Pending',
    dueDate: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        category: task.category || 'Study',
        priority: task.priority || 'Medium',
        status: task.status || 'Pending',
        dueDate: toDateInputValue(task.dueDate),
      });
      setError('');
    }
  }, [task]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.returnValue = '';
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Task title is required.');
      return;
    }
    if (!formData.dueDate) {
      setError('Due date is required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave(task._id, formData);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="stm-dialog"
      aria-labelledby={titleId}
      onClose={() => onClose?.()}
    >
      <div className="p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h1 id={titleId} className="h5 fw-bold mb-0">
            Edit Task
          </h1>
          <button
            type="button"
            className="btn btn-sm btn-light rounded-circle p-2"
            aria-label="Close modal"
            onClick={onClose}
          >
            <FiX size={16} />
          </button>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="edit-task-title" className="form-label fw-medium small">
              Task Title
            </label>
            <input
              id="edit-task-title"
              name="title"
              type="text"
              className="form-control"
              value={formData.title}
              onChange={handleChange}
              required
              minLength={2}
              maxLength={150}
              autoFocus
            />
          </div>

          <div className="mb-3">
            <label htmlFor="edit-task-desc" className="form-label fw-medium small">
              Description
            </label>
            <textarea
              id="edit-task-desc"
              name="description"
              rows={3}
              className="form-control"
              value={formData.description}
              onChange={handleChange}
              maxLength={2000}
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label htmlFor="edit-task-category" className="form-label fw-medium small">
                Category
              </label>
              <select
                id="edit-task-category"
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
            <div className="col-sm-6">
              <label htmlFor="edit-task-priority" className="form-label fw-medium small">
                Priority
              </label>
              <select
                id="edit-task-priority"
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
            <div className="col-sm-6">
              <label htmlFor="edit-task-status" className="form-label fw-medium small">
                Status
              </label>
              <select
                id="edit-task-status"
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
            <div className="col-sm-6">
              <label htmlFor="edit-task-dueDate" className="form-label fw-medium small">
                Due Date
              </label>
              <input
                id="edit-task-dueDate"
                name="dueDate"
                type="date"
                className="form-control"
                value={formData.dueDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-light border px-3"
              disabled={saving}
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-indigo px-4" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};

export default TaskEditModal;
