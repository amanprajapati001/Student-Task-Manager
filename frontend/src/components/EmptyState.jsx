import { Link } from 'react-router-dom';
import { FiInbox, FiPlus } from 'react-icons/fi';

const EmptyState = ({
  title = 'No tasks found',
  description = 'Get started by creating your first academic task.',
  actionLabel = 'Add New Task',
  actionTo = '/tasks/add',
  onAction,
  icon: Icon = FiInbox,
}) => (
  <div className="saas-card p-5 text-center my-3">
    <div
      className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
      style={{
        width: '64px',
        height: '64px',
        backgroundColor: '#eef2ff',
        color: 'var(--stm-indigo)',
      }}
    >
      <Icon size={28} />
    </div>
    <h5 className="fw-bold mb-2">{title}</h5>
    <p className="text-muted mb-4 mx-auto" style={{ maxWidth: '420px' }}>
      {description}
    </p>
    {onAction ? (
      <button type="button" className="btn btn-indigo px-4 py-2" onClick={onAction}>
        <FiPlus className="me-2" />
        {actionLabel}
      </button>
    ) : actionTo ? (
      <Link to={actionTo} className="btn btn-indigo px-4 py-2">
        <FiPlus className="me-2" />
        {actionLabel}
      </Link>
    ) : null}
  </div>
);

export default EmptyState;
