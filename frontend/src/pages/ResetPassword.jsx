import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import FormInput from '../components/FormInput.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import { post, normalizeError } from '../services/api.js';

export default function ResetPassword({ onSwitch }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const resetToken = localStorage.getItem('ff_reset_token');

  const navigate = useNavigate();

  useEffect(() => {
    // Redirect if no token
    if (!resetToken) {
      if (onSwitch) onSwitch('forgot');
      else navigate('/forgot');
    }
  }, [resetToken, onSwitch]);

  async function handleSubmit(e) {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    
    setLoading(true);
    setError('');
    setMessage('');
    
    try {
      const res = await post('/api/auth/reset-password', { resetToken, password });
      if (res && res.ok) {
        setMessage('Password reset successful. You can now login with your new password.');
        localStorage.removeItem('ff_reset_token');
        localStorage.removeItem('ff_reset_email');
        // Redirect to login after 2 seconds
        setTimeout(() => { if (onSwitch) onSwitch('login'); else navigate('/login'); }, 2000);
      } else {
        setError(normalizeError(res.error) || 'Failed to reset password');
      }
    } catch (err) {
      setError(normalizeError(err) || 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout 
      title="Set new password" 
      subtitle="Create a strong password for your account"
      animationType="forgot"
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
      
      {message && (
        <motion.div
          className="auth-message success"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          {message}
        </motion.div>
      )}

      <form onSubmit={handleSubmit}>
        <FormInput 
          label="New Password" 
          type="password" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
          required 
          placeholder="Enter new password"
        />
        
        <FormInput 
          label="Confirm Password" 
          type="password" 
          value={confirmPassword} 
          onChange={e => setConfirmPassword(e.target.value)} 
          required 
          placeholder="Confirm new password"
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
              Resetting Password...
            </motion.div>
          ) : (
            'Reset Password'
          )}
        </motion.button>
        
        <div className="auth-links">
          <motion.a 
            href="#" 
            className="auth-link"
            onClick={(e) => { e.preventDefault(); if (onSwitch) onSwitch('login'); else navigate('/login'); }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Back to login
          </motion.a>
        </div>
      </form>
    </AuthLayout>
  );
}