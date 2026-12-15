const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-5 text-center">
    <div
      className="spinner-border text-primary mb-3"
      role="status"
      style={{ width: '2.25rem', height: '2.25rem', color: 'var(--stm-indigo)' }}
    >
      <span className="visually-hidden">{message}</span>
    </div>
    <p className="text-muted small mb-0">{message}</p>
  </div>
);

export default LoadingSpinner;
