import { useState, useEffect } from 'react';
import { FiUser, FiLock, FiSave, FiCalendar } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userAPI } from '../services/api';

const ProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
  });
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');

    if (profileForm.name.trim().length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }

    setSavingProfile(true);
    try {
      const { data } = await userAPI.updateProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
      });
      updateUserState(data.user);
      showToast('Profile details updated successfully!');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await userAPI.updateProfile({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
      showToast('Password changed successfully!');
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recently';

  return (
    <div className="mx-auto" style={{ maxWidth: '900px' }}>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Student Profile</h1>
        <p className="text-muted small mb-0">Manage your personal details and account security</p>
      </div>

      {/* Account Summary Banner */}
      <div className="saas-card p-4 mb-4 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3">
          <img
            src="/images/aman-avatar.jpg"
            alt={user?.name || 'Aman Prajapati'}
            className="rounded-circle border shadow-sm flex-shrink-0"
            style={{ width: '68px', height: '68px', objectFit: 'cover' }}
          />
          <div>
            <h2 className="h5 fw-bold mb-1">{user?.name || 'Aman Prajapati'}</h2>
            <div className="text-muted small">{user?.email}</div>
            <div className="text-success small fw-medium mt-1">
              KIET Deemed-to-be University • MCA III-A • Room A-201
            </div>
          </div>
        </div>
        <div className="text-muted small d-flex align-items-center gap-2">
          <FiCalendar size={15} />
          <span>Member since {memberSince}</span>
        </div>
      </div>

      <div className="row g-4">
        {/* Update Profile Details */}
        <div className="col-lg-6">
          <div className="saas-card p-4 h-100">
            <h3 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
              <FiUser className="text-primary" />
              Profile Information
            </h3>

            {profileError && (
              <div className="alert alert-danger py-2 small" role="alert">
                {profileError}
              </div>
            )}

            <form onSubmit={handleProfileSubmit}>
              <div className="mb-3">
                <label htmlFor="profile-name" className="form-label small fw-medium">
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  className="form-control"
                  autoComplete="name"
                  required
                  minLength={2}
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="mb-4">
                <label htmlFor="profile-email" className="form-label small fw-medium">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="form-control"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  value={profileForm.email}
                  onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>

              <button
                type="submit"
                className="btn btn-indigo px-4 d-inline-flex align-items-center gap-2"
                disabled={savingProfile}
              >
                <FiSave size={15} />
                {savingProfile ? 'Saving...' : 'Update Profile'}
              </button>
            </form>
          </div>
        </div>

        {/* Change Password */}
        <div className="col-lg-6">
          <div className="saas-card p-4 h-100">
            <h3 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
              <FiLock className="text-primary" />
              Change Password
            </h3>

            {passwordError && (
              <div className="alert alert-danger py-2 small" role="alert">
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit}>
              <div className="mb-3">
                <label htmlFor="current-password" className="form-label small fw-medium">
                  Current Password
                </label>
                <input
                  id="current-password"
                  type="password"
                  className="form-control"
                  autoComplete="current-password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                  }
                />
              </div>

              <div className="mb-3">
                <label htmlFor="new-password" className="form-label small fw-medium">
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  className="form-control"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                  }
                />
              </div>

              <div className="mb-4">
                <label htmlFor="confirm-new-password" className="form-label small fw-medium">
                  Confirm New Password
                </label>
                <input
                  id="confirm-new-password"
                  type="password"
                  className="form-control"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={passwordForm.confirmNewPassword}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, confirmNewPassword: e.target.value }))
                  }
                />
              </div>

              <button
                type="submit"
                className="btn btn-outline-indigo px-4 d-inline-flex align-items-center gap-2"
                disabled={savingPassword}
              >
                <FiLock size={15} />
                {savingPassword ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
