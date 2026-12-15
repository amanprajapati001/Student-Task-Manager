import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBookOpen, FiEye, FiEyeOff, FiZap } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const LoginPage = () => {
  const { login, loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe: formData.rememberMe,
      });
      showToast('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await loginAsDemo();
      showToast('Signed in as Aman Prajapati (KIET MCA III-A)!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3 landing-hero-bg">
      <div className="saas-card p-4 p-sm-5 w-100" style={{ maxWidth: '450px' }}>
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
          <h1 className="h4 fw-bold mb-1">Welcome Back</h1>
          <p className="text-muted small mb-0">Sign in to manage your academic tasks</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="login-email" className="form-label fw-medium small">
              Email Address
            </label>
            <input
              id="login-email"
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
            <label htmlFor="login-password" className="form-label fw-medium small">
              Password
            </label>
            <div className="input-group">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Enter your password"
                autoComplete="current-password"
                enterKeyHint="done"
                required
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

          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="form-check">
              <input
                id="remember-me"
                name="rememberMe"
                type="checkbox"
                className="form-check-input"
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <label htmlFor="remember-me" className="form-check-label small text-secondary">
                Remember me
              </label>
            </div>
          </div>

          <button type="submit" className="btn btn-indigo w-100 py-2 mb-2" disabled={submitting}>
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="position-relative text-center my-3">
          <hr className="text-muted" />
          <span
            className="position-absolute top-50 start-50 translate-middle bg-white px-2 text-muted"
            style={{ fontSize: '0.75rem' }}
          >
            OR
          </span>
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={demoLoading}
          className="btn btn-outline-indigo w-100 py-2 mb-3 d-inline-flex align-items-center justify-content-center gap-2"
        >
          <FiZap size={16} />
          {demoLoading ? 'Signing In...' : 'One-Click Demo Student Login'}
        </button>

        <p className="text-center text-muted small mb-0">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="fw-semibold text-decoration-none"
            style={{ color: 'var(--stm-indigo)' }}
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
