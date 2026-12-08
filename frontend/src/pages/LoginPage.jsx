import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import NotificationBanner from '../components/NotificationBanner';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  MediSlotLogo,
  PhoneIcon,
  ShieldCheckIcon,
  UserIcon,
  VideoIcon,
} from '../components/Icons';

export default function LoginPage() {
  const { login, token, role, user } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const switchMode = (registerMode) => {
    setIsRegister(registerMode);
    setFieldErrors({});
    setFeedback({ type: '', text: '' });
  };

  const validate = () => {
    const errs = {};
    if (isRegister && !form.name.trim()) {
      errs.name = 'Full name is required.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!form.password || form.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    if (isRegister && !/^\d{10}$/.test(form.phone.trim())) {
      errs.phone = 'Phone number must be exactly 10 digits.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    if (!validate()) return;

    setLoading(true);
    try {
      if (isRegister) {
        await api('/auth/register', {
          method: 'POST',
          body: {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            phone: form.phone.trim(),
          },
        });
        setIsRegister(false);
        setForm((prev) => ({ ...prev, password: '' }));
        setFeedback({ type: 'success', text: 'Registration successful. Please sign in with your credentials.' });
      } else {
        const data = await api('/auth/login', {
          method: 'POST',
          body: { email: form.email.trim(), password: form.password },
        });
        login(data);
        navigate(data.user.role === 'doctor' ? '/doctor' : '/book');
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Authentication failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const dashboardPath = role === 'doctor' ? '/doctor' : '/book';

  return (
    <div className="auth-split">
      <section className="auth-visual" aria-label="MediSlot Healthcare Platform Overview">
        <div className="auth-visual-inner">
          <div className="auth-kicker">
            <MediSlotLogo size={15} />
            <span>Trusted Clinic Scheduling</span>
          </div>
          <h1>Modern healthcare booking built around your schedule.</h1>
          <p>
            Connect with verified specialists, compare transparent consultation fees, and manage in-clinic or video
            appointments from one unified platform.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <CalendarIcon size={18} />
              </div>
              <div>
                <div className="auth-feature-title">Instant Slot Confirmation</div>
                <div className="auth-feature-desc">
                  Browse real-time doctor availability and reserve morning clinic slots in seconds.
                </div>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <VideoIcon size={18} />
              </div>
              <div>
                <div className="auth-feature-title">In-Person &amp; Video Consultations</div>
                <div className="auth-feature-desc">
                  Choose clinic visits or save 20% automatically on scheduled video consultations.
                </div>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <CheckCircleIcon size={18} />
              </div>
              <div>
                <div className="auth-feature-title">Live Care Progress</div>
                <div className="auth-feature-desc">
                  Track every visit from booking and check-in through consultation completion.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-trust-footer">
          <span className="auth-trust-item">
            <ShieldCheckIcon size={16} />
            Role-protected patient &amp; doctor access
          </span>
          <span className="auth-trust-item">
            <CheckCircleIcon size={16} />
            No hidden booking fees
          </span>
        </div>
      </section>

      <section className="auth-form-pane">
        <div className="card-elevated auth-card">
          {token && (
            <div style={{ marginBottom: 18 }}>
              <NotificationBanner
                type="info"
                message={
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <span>Signed in as <strong>{user?.name || 'User'}</strong>.</span>
                    <Link to={dashboardPath} style={{ fontWeight: 700, textDecoration: 'underline' }}>
                      Go to Dashboard
                    </Link>
                  </div>
                }
              />
            </div>
          )}

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              className={`auth-tab ${!isRegister ? 'active' : ''}`}
              onClick={() => switchMode(false)}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={`auth-tab ${isRegister ? 'active' : ''}`}
              onClick={() => switchMode(true)}
            >
              Create Account
            </button>
          </div>

          <div style={{ marginBottom: 20 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem', color: 'var(--navy-900)' }}>
              {isRegister ? 'Create your patient account' : 'Welcome back'}
            </h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {isRegister
                ? 'Register in under a minute to book and manage clinic appointments.'
                : 'Sign in with your MediSlot email and password to continue.'}
            </p>
          </div>

          {feedback.text && (
            <div style={{ marginBottom: 16 }}>
              <NotificationBanner
                type={feedback.type === 'success' ? 'success' : 'error'}
                message={feedback.text}
                onClose={() => setFeedback({ type: '', text: '' })}
              />
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: 15 }}>
            {isRegister && (
              <div className="field">
                <label htmlFor="auth-name" className="field-label">
                  Full Name
                </label>
                <div className="input-wrap">
                  <span className="input-icon-left">
                    <UserIcon size={17} />
                  </span>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    className={`input has-left-icon ${fieldErrors.name ? 'input-error' : ''}`}
                    placeholder="e.g., Aarav Sharma"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>
                {fieldErrors.name && <span className="field-error-text">{fieldErrors.name}</span>}
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email" className="field-label">
                Email Address
              </label>
              <div className="input-wrap">
                <span className="input-icon-left">
                  <MailIcon size={17} />
                </span>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  className={`input has-left-icon ${fieldErrors.email ? 'input-error' : ''}`}
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
              {fieldErrors.email && <span className="field-error-text">{fieldErrors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="auth-password" className="field-label">
                Password
              </label>
              <div className="input-wrap">
                <span className="input-icon-left">
                  <LockIcon size={17} />
                </span>
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input has-left-icon has-right-btn ${fieldErrors.password ? 'input-error' : ''}`}
                  placeholder={isRegister ? 'Minimum 6 characters' : 'Enter your password'}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  required
                />
                <button
                  type="button"
                  className="icon-btn-inside"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
              {fieldErrors.password && <span className="field-error-text">{fieldErrors.password}</span>}
            </div>

            {isRegister && (
              <div className="field">
                <label htmlFor="auth-phone" className="field-label">
                  Phone Number
                </label>
                <div className="input-wrap">
                  <span className="input-icon-left">
                    <PhoneIcon size={17} />
                  </span>
                  <input
                    id="auth-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className={`input has-left-icon ${fieldErrors.phone ? 'input-error' : ''}`}
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    required
                  />
                </div>
                {fieldErrors.phone && <span className="field-error-text">{fieldErrors.phone}</span>}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={loading}>
              <span>{loading ? 'Please wait…' : isRegister ? 'Create Patient Account' : 'Sign In to MediSlot'}</span>
              {!loading && <ArrowRightIcon size={17} />}
            </button>
          </form>

          <div
            style={{
              marginTop: 20,
              paddingTop: 18,
              borderTop: '1px solid var(--border-subtle)',
              textAlign: 'center',
              fontSize: '0.86rem',
              color: 'var(--text-secondary)',
            }}
          >
            {isRegister ? 'Already registered with MediSlot?' : 'New patient at MediSlot?'}{' '}
            <button
              type="button"
              onClick={() => switchMode(!isRegister)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--teal-700)',
                fontWeight: 700,
                cursor: 'pointer',
                padding: 0,
                fontSize: '0.86rem',
              }}
            >
              {isRegister ? 'Sign in instead' : 'Create an account'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
