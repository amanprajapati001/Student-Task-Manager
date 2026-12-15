import { useEffect, useState, useCallback } from 'react';
import { FiCheckCircle, FiRotateCcw, FiTrash2, FiCalendar } from 'react-icons/fi';
import { taskAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { CategoryBadge, PriorityBadge } from '../components/TaskBadges';

const CompletedTasksPage = () => {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  const fetchCompleted = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await taskAPI.getAll({ status: 'Completed', sort: 'dueDate_desc' });
      setTasks(data.tasks || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load completed tasks.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchCompleted();
  }, [fetchCompleted]);

  const handleReopen = async (task) => {
    try {
      await taskAPI.updateStatus(task._id, 'Pending');
      showToast(`"${task.title}" moved back to Pending.`);
      fetchCompleted();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not reopen task.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeletingLoading(true);
    try {
      await taskAPI.remove(deletingTask._id);
      showToast('Completed task deleted.');
      setDeletingTask(null);
      fetchCompleted();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete task.', 'error');
    } finally {
      setDeletingLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Recently';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Completed Tasks</h1>
          <p className="text-muted small mb-0">
            Review your finished coursework, assignments, and milestones
          </p>
        </div>
        <span
          className="badge rounded-pill px-3 py-2 fw-semibold"
          style={{ backgroundColor: '#dcfce7', color: '#15803d' }}
        >
          {tasks.length} Completed
        </span>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading completed tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No completed tasks yet"
          description="Once you finish a task and mark it as completed, it will appear here with completion details."
          actionLabel="View All Tasks"
          actionTo="/tasks"
          icon={FiCheckCircle}
        />
      ) : (
        <div className="row g-3">
          {tasks.map((task) => (
            <div key={task._id} className="col-md-6 col-xl-4">
              <div className="saas-card saas-card-hover p-4 h-100 d-flex flex-column">
                <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                  <div className="d-flex align-items-center gap-2">
                    <FiCheckCircle className="text-success flex-shrink-0" size={18} />
                    <h2 className="h6 fw-bold mb-0">{task.title}</h2>
                  </div>
                </div>

                {task.description && (
                  <p className="text-muted small mb-3">{task.description}</p>
                )}

                <div className="d-flex flex-wrap gap-2 mb-3">
                  <CategoryBadge category={task.category} />
                  <PriorityBadge priority={task.priority} />
                </div>

                <div className="mt-auto pt-3 border-top d-flex align-items-center justify-content-between gap-2">
                  <div className="text-muted small d-flex align-items-center gap-1">
                    <FiCalendar size={14} />
                    <span>Completed {formatDate(task.completedAt || task.updatedAt)}</span>
                  </div>

                  <div className="d-flex gap-1">
                    <button
                      type="button"
                      className="btn btn-sm btn-light border"
                      title="Reopen task"
                      aria-label={`Reopen ${task.title}`}
                      onClick={() => handleReopen(task)}
                    >
                      <FiRotateCcw size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      title="Delete task"
                      aria-label={`Delete ${task.title}`}
                      onClick={() => setDeletingTask(task)}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete Completed Task?"
        message={`Remove "${deletingTask?.title}" permanently?`}
        loading={deletingLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
};

export default CompletedTasksPage;
