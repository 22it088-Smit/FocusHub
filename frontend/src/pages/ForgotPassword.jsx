import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import FormInput from '../components/FormInput.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import { post, normalizeError } from '../services/api.js';

export default function ForgotPassword({ onSwitch }) {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('request'); // request or verify
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // Test backend connection on component mount
  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await fetch('http://localhost:4000/');
        const data = await response.json();
        console.log('Backend health check:', data);
      } catch (err) {
        console.error('Backend connection failed:', err);
        setError('Cannot connect to server. Please ensure the backend is running on port 4000.');
      }
    };
    testConnection();
  }, []);


  async function handleSendOtp(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    
    try {
      console.log('Sending OTP request for email:', email);
      const res = await post('/api/auth/forgot-password', { email });
      console.log('Response:', res);
      
      if (res && res.ok) {
        setMessage('OTP sent. Please check your email.');
        setStep('verify');
      } else {
        const raw = res?.error ?? res?.message ?? res ?? 'Failed to send OTP';
        const errorMsg = normalizeError(raw) || 'Failed to send OTP';
        console.error('API Error:', raw);
        setError(errorMsg);
      }
    } catch (err) {
      console.error('Network error:', err);
      setError('Network error. Please check if the server is running and try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    
    try {
      console.log('Verifying OTP for email:', email, 'OTP:', otp);
      const res = await post('/api/auth/verify-otp', { email, otp });
      console.log('Verify OTP Response:', res);
      
      if (res && res.resetToken) {
        localStorage.setItem('ff_reset_token', res.resetToken);
        localStorage.setItem('ff_reset_email', email);
        setMessage('OTP verified. You can now reset your password.');
        if (onSwitch) onSwitch('reset'); else navigate('/reset');
      } else {
        const raw = res?.error ?? res?.message ?? res ?? 'Invalid OTP';
        const errorMsg = normalizeError(raw) || 'Invalid OTP';
        console.error('OTP Verification Error:', raw);
        setError(errorMsg);
      }
    } catch (err) {
      console.error('Network error during OTP verification:', err);
      setError(normalizeError(err) || 'Network error. Please check if the server is running and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout 
      title={step === 'request' ? 'Reset your password' : 'Verify OTP'} 
      subtitle={step === 'request' ? 'Enter your email to receive a password reset OTP' : 'Enter the OTP sent to your email'}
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

      {step === 'request' ? (
        <form onSubmit={handleSendOtp}>
          <FormInput 
            label="Email Address" 
            type="email" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            required 
            placeholder="Enter your email address"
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
                Sending OTP...
              </motion.div>
            ) : (
              'Send OTP'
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
      ) : (
        <form onSubmit={handleVerifyOtp}>
          <FormInput 
            label="Enter OTP" 
            value={otp} 
            onChange={e => setOtp(e.target.value)} 
            required 
            placeholder="Enter 6-digit OTP"
            maxLength="6"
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
                Verifying...
              </motion.div>
            ) : (
              'Verify OTP'
            )}
          </motion.button>
          
          <div className="auth-links">
            <motion.a 
              href="#" 
              className="auth-link"
              onClick={(e) => { e.preventDefault(); setStep('request'); }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{ marginRight: '1rem' }}
            >
              Resend OTP
            </motion.a>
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
      )}
    </AuthLayout>
  );
}