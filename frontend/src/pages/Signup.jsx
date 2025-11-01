import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import FormInput from '../components/FormInput.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import { post, normalizeError } from '../services/api.js';
import { notify } from '../services/notifications.js';

export default function Signup({ onSwitch, onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await post('/api/auth/signup', { name, email, password });
      if (res && res.token) {
        localStorage.setItem('ff_token', res.token);
        if (res.user) {
          localStorage.setItem('ff_user', JSON.stringify(res.user));
          if (onLogin) onLogin(res.user, res.token);
        }
        notify.success(`Welcome to FocusFlick, ${name}! 🚀 Let's boost your productivity!`);
        navigate('/');
      } else if (res && res.ok === false) {
        const errorMsg = normalizeError(res.error) || 'Signup failed';
        setError(errorMsg);
        notify.error(errorMsg);
      } else {
        setError('Signup failed');
        notify.error('Signup failed. Please try again.');
      }
    } catch (err) {
      const errorMsg = normalizeError(err) || 'Network error. Please try again.';
      setError(errorMsg);
      notify.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout 
      title="Create your account" 
      subtitle="Join FocusFlick to boost your productivity"
      animationType="signup"
    >
      {error && (
        <motion.div
          className="auth-message error"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          {error}
        </motion.div>
      )}
      
      <form onSubmit={handleSubmit}>
        <FormInput 
          label="Full Name" 
          value={name} 
          onChange={e => setName(e.target.value)} 
          required 
          placeholder="Enter your full name"
        />
        
        <FormInput 
          label="Email Address" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
          type="email" 
          required 
          placeholder="Enter your email"
        />
        
        <FormInput 
          label="Password" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
          type="password" 
          required 
          placeholder="Create a strong password"
        />
        
        <motion.button 
          className="auth-button" 
          type="submit"
          disabled={loading}
          whileHover={{ scale: loading ? 1 : 1.02 }}
          whileTap={{ scale: loading ? 1 : 0.98 }}
        >
          {loading ? (
            <motion.div
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTop: '2px solid white',
                  borderRadius: '50%'
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
              Creating account...
            </motion.div>
          ) : (
            'Create Account'
          )}
        </motion.button>
        
        <div className="auth-links">
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Already have an account?{' '}
          </span>
          <motion.a 
            href="#" 
            className="auth-link"
            onClick={(e) => { e.preventDefault(); if (onSwitch) onSwitch('login'); else navigate('/login'); }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Sign in
          </motion.a>
        </div>
      </form>
    </AuthLayout>
  );
}