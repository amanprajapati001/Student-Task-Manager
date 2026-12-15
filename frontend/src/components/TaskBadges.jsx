import { FiAlertTriangle, FiClock, FiCheckCircle } from 'react-icons/fi';

export const TASK_CATEGORIES = [
  'College',
  'Assignments',
  'Study',
  'Projects',
  'Exams',
  'Personal',
];

export const TASK_PRIORITIES = ['High', 'Medium', 'Low'];
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];

export const PriorityBadge = ({ priority }) => {
  const styles = {
    High: { bg: '#fee2e2', color: '#b91c1c' },
    Medium: { bg: '#fef3c7', color: '#b45309' },
    Low: { bg: '#dcfce7', color: '#15803d' },
  };
  const style = styles[priority] || styles.Medium;

  return (
    <span
      className="badge rounded-pill fw-semibold px-2 py-1"
      style={{ backgroundColor: style.bg, color: style.color, fontSize: '0.75rem' }}
    >
      {priority}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const styles = {
    Pending: { bg: '#f1f5f9', color: '#475569' },
    'In Progress': { bg: '#dbeafe', color: '#1d4ed8' },
    Completed: { bg: '#dcfce7', color: '#15803d' },
  };
  const style = styles[status] || styles.Pending;

  return (
    <span
      className="badge rounded-pill fw-semibold px-2 py-1"
      style={{ backgroundColor: style.bg, color: style.color, fontSize: '0.75rem' }}
    >
      {status}
    </span>
  );
};

export const CategoryBadge = ({ category }) => {
  const styles = {
    College: { bg: '#ede9fe', color: '#6d28d9' },
    Assignments: { bg: '#e0e7ff', color: '#4338ca' },
    Study: { bg: '#e0f2fe', color: '#0369a1' },
    Projects: { bg: '#fae8ff', color: '#a21caf' },
    Exams: { bg: '#ffedd5', color: '#c2410c' },
    Personal: { bg: '#f1f5f9', color: '#334155' },
  };
  const style = styles[category] || styles.Study;

  return (
    <span
      className="badge rounded-pill fw-medium px-2 py-1"
      style={{ backgroundColor: style.bg, color: style.color, fontSize: '0.75rem' }}
    >
      {category}
    </span>
  );
};

export const getDeadlineMeta = (dueDate, status) => {
  const due = new Date(dueDate);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const diffDays = Math.round((startOfDue - startOfToday) / (1000 * 60 * 60 * 24));

  const formatted = due.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (status === 'Completed') {
    return { formatted, state: 'completed', label: formatted };
  }
  if (diffDays < 0) {
    return {
      formatted,
      state: 'overdue',
      label: `Overdue (${Math.abs(diffDays)}d ago)`,
    };
  }
  if (diffDays === 0) {
    return { formatted, state: 'today', label: 'Due Today' };
  }
  if (diffDays <= 3) {
    return {
      formatted,
      state: 'soon',
      label: `Due in ${diffDays}d`,
    };
  }
  return { formatted, state: 'normal', label: formatted };
};

export const DueDateBadge = ({ dueDate, status }) => {
  const meta = getDeadlineMeta(dueDate, status);

  if (meta.state === 'completed') {
    return (
      <span className="text-success small fw-medium d-inline-flex align-items-center gap-1">
        <FiCheckCircle size={13} />
        {meta.formatted}
      </span>
    );
  }
  if (meta.state === 'overdue') {
    return (
      <span className="text-danger small fw-semibold d-inline-flex align-items-center gap-1" title={meta.formatted}>
        <FiAlertTriangle size={13} />
        {meta.label}
      </span>
    );
  }
  if (meta.state === 'today' || meta.state === 'soon') {
    return (
      <span className="text-warning-emphasis small fw-semibold d-inline-flex align-items-center gap-1" title={meta.formatted}>
        <FiClock size={13} />
        {meta.label}
      </span>
    );
  }
  return <span className="text-muted small">{meta.formatted}</span>;
};
