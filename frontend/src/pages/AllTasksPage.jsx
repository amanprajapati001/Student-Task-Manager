import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FiSearch,
  FiPlusCircle,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiRotateCcw,
} from 'react-icons/fi';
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
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../components/TaskBadges';

const AllTasksPage = () => {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('All');
  const [priority, setPriority] = useState('All');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState('priority_asc');

  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  useEffect(() => {
    const urlSearch = searchParams.get('search');
    if (urlSearch !== null) {
      setSearch(urlSearch);
    }
  }, [searchParams]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await taskAPI.getAll({
        search: search.trim() || undefined,
        category,
        priority,
        status,
        sort,
      });
      setTasks(data.tasks || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load tasks.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, category, priority, status, sort, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const handleSaveEdit = async (id, updatedPayload) => {
    await taskAPI.update(id, updatedPayload);
    showToast('Task updated successfully!');
    setEditingTask(null);
    fetchTasks();
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeletingLoading(true);
    try {
      await taskAPI.remove(deletingTask._id);
      showToast('Task deleted successfully.');
      setDeletingTask(null);
      fetchTasks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete task.', 'error');
    } finally {
      setDeletingLoading(false);
    }
  };

  const handleQuickStatus = async (task, nextStatus) => {
    try {
      await taskAPI.updateStatus(task._id, nextStatus);
      showToast(`Task marked as ${nextStatus}.`);
      fetchTasks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update status.', 'error');
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setPriority('All');
    setStatus('All');
    setSort('priority_asc');
  };

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">All Tasks</h1>
          <p className="text-muted small mb-0">
            Search, filter, sort, and manage all your academic tasks
          </p>
        </div>
        <Link to="/tasks/add" className="btn btn-indigo px-4 py-2 d-inline-flex align-items-center gap-2 align-self-start">
          <FiPlusCircle size={17} />
          Add Task
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="saas-card p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-4 col-lg-3">
            <label htmlFor="filter-search" className="form-label small fw-medium mb-1">
              Search
            </label>
            <div className="input-group">
              <span className="input-group-text bg-white text-muted border-end-0">
                <FiSearch size={15} />
              </span>
              <input
                id="filter-search"
                type="search"
                className="form-control border-start-0 ps-0"
                placeholder="Search by title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <label htmlFor="filter-category" className="form-label small fw-medium mb-1">
              Category
            </label>
            <select
              id="filter-category"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <label htmlFor="filter-priority" className="form-label small fw-medium mb-1">
              Priority
            </label>
            <select
              id="filter-priority"
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="All">All Priorities</option>
              {TASK_PRIORITIES.map((pri) => (
                <option key={pri} value={pri}>
                  {pri}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <label htmlFor="filter-status" className="form-label small fw-medium mb-1">
              Status
            </label>
            <select
              id="filter-status"
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {TASK_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <label htmlFor="filter-sort" className="form-label small fw-medium mb-1">
              Sort By
            </label>
            <select
              id="filter-sort"
              className="form-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="priority_asc">Priority (High → Low)</option>
              <option value="dueDate_asc">Due Date (Earliest)</option>
              <option value="dueDate_desc">Due Date (Latest)</option>
              <option value="createdAt_desc">Newest Created</option>
            </select>
          </div>

          <div className="col-12 col-md-4 col-lg-1 d-grid">
            <button
              type="button"
              className="btn btn-light border"
              title="Reset filters"
              onClick={handleResetFilters}
            >
              <FiRotateCcw size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Tasks Table */}
      {loading ? (
        <LoadingSpinner message="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No matching tasks"
          description={
            search || category !== 'All' || priority !== 'All' || status !== 'All'
              ? 'Try clearing or adjusting your search and filter criteria.'
              : 'You have not created any tasks yet. Add your first task to get started!'
          }
          actionLabel={
            search || category !== 'All' || priority !== 'All' || status !== 'All'
              ? 'Reset Filters'
              : 'Add New Task'
          }
          onAction={
            search || category !== 'All' || priority !== 'All' || status !== 'All'
              ? handleResetFilters
              : undefined
          }
          actionTo="/tasks/add"
        />
      ) : (
        <div className="saas-card p-2 p-sm-3">
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="All tasks table">
            <table className="stm-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task._id}>
                    <td data-label="Task" style={{ maxWidth: '300px' }}>
                      <div className="fw-semibold">{task.title}</div>
                      {task.description && (
                        <div className="text-muted small text-truncate" style={{ maxWidth: '280px' }}>
                          {task.description}
                        </div>
                      )}
                    </td>
                    <td data-label="Category">
                      <CategoryBadge category={task.category} />
                    </td>
                    <td data-label="Priority">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td data-label="Status">
                      <StatusBadge status={task.status} />
                    </td>
                    <td data-label="Due Date">
                      <DueDateBadge dueDate={task.dueDate} status={task.status} />
                    </td>
                    <td data-label="Actions" className="text-end">
                      <div className="d-inline-flex align-items-center gap-1">
                        {task.status !== 'Completed' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            title="Mark as Completed"
                            aria-label={`Mark ${task.title} as completed`}
                            onClick={() => handleQuickStatus(task, 'Completed')}
                          >
                            <FiCheckCircle size={15} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-light border"
                          title="Edit task"
                          aria-label={`Edit ${task.title}`}
                          onClick={() => setEditingTask(task)}
                        >
                          <FiEdit2 size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          title="Delete task"
                          aria-label={`Delete ${task.title}`}
                          onClick={() => setDeletingTask(task)}
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
        message={`Are you sure you want to delete "${deletingTask?.title}"? This action cannot be undone.`}
        loading={deletingLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
};

export default AllTasksPage;
