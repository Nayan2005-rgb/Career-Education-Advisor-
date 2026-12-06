import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';

export default function Register({ onRegister }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', grade: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8 || !/[a-zA-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      setError('Password must be at least 8 characters long and include at least one letter and one number.');
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await authAPI.register(form);
      localStorage.setItem('token', data.token);
      onRegister();
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <h2>Create Your Account</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input type="text" name="name" placeholder="Full Name" onChange={handleChange} required disabled={isLoading} />
        <input type="email" name="email" placeholder="Email" onChange={handleChange} required disabled={isLoading} />
        <input
          type="password"
          name="password"
          placeholder="Password (min 8 chars, letter + number)"
          minLength={8}
          onChange={handleChange}
          required
          disabled={isLoading}
        />
        <input type="text" name="grade" placeholder="Grade / Year (e.g. 12th, Undergrad)" onChange={handleChange} disabled={isLoading} />
        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading ? 'Creating Account...' : 'Register'}
        </button>
      </form>
      <p>Already have an account? <Link to="/login">Login</Link></p>
    </div>
  );
}
