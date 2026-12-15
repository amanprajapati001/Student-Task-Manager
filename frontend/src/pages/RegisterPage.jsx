import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBookOpen, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      showToast('Account created! Welcome to Student Task Manager.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3 landing-hero-bg">
      <div className="saas-card p-4 p-sm-5 w-100" style={{ maxWidth: '460px' }}>
        <div className="text-center mb-4">
          <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-3">
            <div
              className="rounded-3 d-flex align-items-center justify-content-center"
              style={{
                width: '40px',
                height: '40px',
                backgroundColor: 'var(--stm-sage-pill)',
                color: 'var(--stm-indigo-hover)',
              }}
            >
              <FiBookOpen size={20} />
            </div>
            <span className="fw-bold brand-font fs-5">TaskFlow</span>
          </Link>
          <h1 className="h4 fw-bold mb-1">Create Student Account</h1>
          <p className="text-muted small mb-0">Start organizing your academic tasks today</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="reg-name" className="form-label fw-medium small">
              Full Name
            </label>
            <input
              id="reg-name"
              name="name"
              type="text"
              className="form-control"
              placeholder="e.g., Aarav Sharma"
              autoComplete="name"
              enterKeyHint="next"
              required
              minLength={2}
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="reg-email" className="form-label fw-medium small">
              Email Address
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="form-control"
              placeholder="student@university.edu"
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              required
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="reg-password" className="form-label fw-medium small">
              Password
            </label>
            <div className="input-group">
              <input
                id="reg-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="At least 6 characters"
                autoComplete="new-password"
                enterKeyHint="next"
                required
                minLength={6}
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="btn btn-outline-secondary border-start-0"
                style={{ borderColor: '#dcd6f7' }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="reg-confirm-password" className="form-label fw-medium small">
              Confirm Password
            </label>
            <input
              id="reg-confirm-password"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              className="form-control"
              placeholder="Re-enter your password"
              autoComplete="new-password"
              enterKeyHint="done"
              required
              minLength={6}
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-indigo w-100 py-2 mb-3" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-muted small mb-0">
          Already have an account?{' '}
          <Link to="/login" className="fw-semibold text-decoration-none" style={{ color: 'var(--stm-indigo)' }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
