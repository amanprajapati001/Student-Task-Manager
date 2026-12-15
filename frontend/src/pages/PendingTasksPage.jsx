import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiClock, FiCheckCircle, FiPlay, FiEdit2, FiTrash2, FiPlusCircle } from 'react-icons/fi';
import { taskAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import TaskEditModal from '../components/TaskEditModal';
import {
  CategoryBadge,
  PriorityBadge,
  StatusBadge,
  DueDateBadge,
  getDeadlineMeta,
} from '../components/TaskBadges';

const PendingTasksPage = () => {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await taskAPI.getAll({ sort: 'dueDate_asc' });
      const activeTasks = (data.tasks || []).filter((t) => t.status !== 'Completed');
      setTasks(activeTasks);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load pending tasks.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  const handleStatusChange = async (task, nextStatus) => {
    try {
      await taskAPI.updateStatus(task._id, nextStatus);
      showToast(`Task marked as ${nextStatus}.`);
      fetchPending();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update status.', 'error');
    }
  };

  const handleSaveEdit = async (id, payload) => {
    await taskAPI.update(id, payload);
    showToast('Task updated successfully!');
    setEditingTask(null);
    fetchPending();
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeletingLoading(true);
    try {
      await taskAPI.remove(deletingTask._id);
      showToast('Task deleted.');
      setDeletingTask(null);
      fetchPending();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete task.', 'error');
    } finally {
      setDeletingLoading(false);
    }
  };

  const overdueCount = tasks.filter(
    (t) => getDeadlineMeta(t.dueDate, t.status).state === 'overdue'
  ).length;

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Pending & In-Progress Tasks</h1>
          <p className="text-muted small mb-0">
            Stay on top of upcoming and overdue academic deadlines
            {overdueCount > 0 && (
              <span className="text-danger fw-semibold ms-2">({overdueCount} overdue)</span>
            )}
          </p>
        </div>
        <Link to="/tasks/add" className="btn btn-indigo px-4 py-2 d-inline-flex align-items-center gap-2 align-self-start">
          <FiPlusCircle size={17} />
          Add Task
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading pending tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="All caught up!"
          description="You have no pending or in-progress tasks right now. Great job staying on schedule!"
          actionLabel="Create New Task"
          actionTo="/tasks/add"
          icon={FiClock}
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {tasks.map((task) => {
            const deadline = getDeadlineMeta(task.dueDate, task.status);
            const isOverdue = deadline.state === 'overdue';
            const isSoon = deadline.state === 'today' || deadline.state === 'soon';

            return (
              <div
                key={task._id}
                className="saas-card p-3 p-sm-4"
                style={{
                  borderLeft: isOverdue
                    ? '4px solid #dc2626'
                    : isSoon
                      ? '4px solid #d97706'
                      : '4px solid var(--stm-indigo)',
                }}
              >
                <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
                  <div className="flex-grow-1">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <h2 className="h6 fw-bold mb-0">{task.title}</h2>
                      <StatusBadge status={task.status} />
                    </div>
                    {task.description && (
                      <p className="text-muted small mb-2">{task.description}</p>
                    )}
                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <CategoryBadge category={task.category} />
                      <PriorityBadge priority={task.priority} />
                      <DueDateBadge dueDate={task.dueDate} status={task.status} />
                    </div>
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-2 flex-shrink-0">
                    {task.status === 'Pending' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                        onClick={() => handleStatusChange(task, 'In Progress')}
                      >
                        <FiPlay size={14} />
                        Start
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1"
                      onClick={() => handleStatusChange(task, 'Completed')}
                    >
                      <FiCheckCircle size={14} />
                      Complete
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-light border"
                      aria-label={`Edit ${task.title}`}
                      onClick={() => setEditingTask(task)}
                    >
                      <FiEdit2 size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      aria-label={`Delete ${task.title}`}
                      onClick={() => setDeletingTask(task)}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TaskEditModal
        open={Boolean(editingTask)}
        task={editingTask}
        onSave={handleSaveEdit}
        onClose={() => setEditingTask(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete Task?"
        message={`Are you sure you want to delete "${deletingTask?.title}"?`}
        loading={deletingLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
};

export default PendingTasksPage;
