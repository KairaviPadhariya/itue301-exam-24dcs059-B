import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      if (isRegister) {
        await api('/auth/register', { method: 'POST', body: form });
        setIsRegister(false);
        setMessage('Registered. Please login.');
      } else {
        const data = await api('/auth/login', { method: 'POST', body: { email: form.email, password: form.password } });
        login(data);
        navigate(data.user.role === 'doctor' ? '/doctor' : '/book');
      }
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 10 }}>
      <h2>{isRegister ? 'Register' : 'Login'}</h2>
      {isRegister && <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
      {isRegister && <input name="phone" placeholder="Phone (10 digits)" value={form.phone} onChange={handleChange} required />}
      <button disabled={loading}>{loading ? 'Please wait…' : isRegister ? 'Register' : 'Login'}</button>
      <button type="button" onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? 'Have an account? Login' : 'New patient? Register'}
      </button>
      {message && <p>{message}</p>}
    </form>
  );
}
