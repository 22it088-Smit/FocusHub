import React from 'react';
import { motion } from 'framer-motion';

const AuthLayout = ({ children, title, subtitle, animationType = 'login' }) => {
  const getAnimationComponent = () => {
    switch (animationType) {
      case 'login':
        return (
          <div className="auth-animation">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              style={{
                background: 'linear-gradient(135deg, rgba(66, 99, 235, 0.1), rgba(168, 85, 247, 0.1))',
                borderRadius: '24px',
                padding: '3rem',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <motion.div
                animate={{ 
                  rotateY: [0, 360],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 15,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                style={{
                  width: '180px',
                  height: '180px',
                  background: 'linear-gradient(45deg, #4F46E5, #7C3AED, #EC4899)',
                  borderRadius: '24px',
                  margin: '0 auto 2rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3.5rem',
                  color: 'white',
                  boxShadow: '0 20px 40px rgba(79, 70, 229, 0.3)',
                  position: 'relative'
                }}
              >
                🚀
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.7, 1, 0.7]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    borderRadius: '24px',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                    top: 0,
                    left: 0
                  }}
                />
              </motion.div>
              
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                style={{
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  marginBottom: '1rem',
                  color: 'var(--text-primary)',
                  background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Welcome to FocusFlick
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '1rem',
                  lineHeight: '1.6'
                }}
              >
                Boost your productivity with our powerful focus tools and habit tracking system.
              </motion.p>
              
              {/* Enhanced floating elements */}
              {[
                { icon: '⏱️', delay: 0, color: '#10B981' },
                { icon: '📊', delay: 2, color: '#F59E0B' },
                { icon: '✨', delay: 4, color: '#8B5CF6' }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  animate={{ 
                    y: [-15, 15, -15],
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ 
                    duration: 6 + index,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: item.delay
                  }}
                  style={{
                    position: 'absolute',
                    top: `${20 + index * 25}px`,
                    right: `${20 + index * 15}px`,
                    width: '50px',
                    height: '50px',
                    background: `linear-gradient(45deg, ${item.color}, ${item.color}dd)`,
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem',
                    color: 'white',
                    boxShadow: `0 8px 16px ${item.color}40`
                  }}
                >
                  {item.icon}
                </motion.div>
              ))}
            </motion.div>
          </div>
        );
      case 'signup':
        return (
          <div className="auth-animation">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              style={{
                background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(16, 185, 129, 0.1))',
                borderRadius: '24px',
                padding: '3rem',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{ 
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                style={{
                  width: '180px',
                  height: '180px',
                  background: 'linear-gradient(45deg, #22C55E, #16A34A, #15803D)',
                  borderRadius: '50%',
                  margin: '0 auto 2rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3.5rem',
                  color: 'white',
                  boxShadow: '0 20px 40px rgba(34, 197, 94, 0.3)',
                  position: 'relative'
                }}
              >
                ✨
                {/* Sparkle particles */}
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{
                      scale: [0, 1, 0],
                      opacity: [0, 1, 0],
                      rotate: [0, 180]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: i * 0.3,
                      ease: "easeInOut"
                    }}
                    style={{
                      position: 'absolute',
                      width: '8px',
                      height: '8px',
                      background: 'white',
                      borderRadius: '50%',
                      top: `${20 + Math.sin(i * 60) * 60}px`,
                      left: `${20 + Math.cos(i * 60) * 60}px`
                    }}
                  />
                ))}
              </motion.div>
              
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                style={{
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  marginBottom: '1rem',
                  color: 'var(--text-primary)',
                  background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Start Your Journey
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '1rem',
                  lineHeight: '1.6'
                }}
              >
                Join thousands of users who have transformed their productivity with FocusFlick.
              </motion.p>
              
              {/* Growth indicators */}
              {[
                { icon: '🎯', color: '#3B82F6', delay: 0 },
                { icon: '🏆', color: '#F59E0B', delay: 1 },
                { icon: '🚀', color: '#8B5CF6', delay: 2 }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  animate={{
                    scale: [1, 1.2, 1],
                    y: [-10, 10, -10],
                    rotate: [0, 360]
                  }}
                  transition={{
                    duration: 5 + index,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: item.delay
                  }}
                  style={{
                    position: 'absolute',
                    bottom: `${30 + index * 20}px`,
                    right: `${30 + index * 10}px`,
                    width: '45px',
                    height: '45px',
                    background: `linear-gradient(45deg, ${item.color}, ${item.color}dd)`,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.1rem',
                    boxShadow: `0 8px 16px ${item.color}40`
                  }}
                >
                  {item.icon}
                </motion.div>
              ))}
            </motion.div>
          </div>
        );
      case 'forgot':
        return (
          <div className="auth-animation">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              style={{
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(217, 119, 6, 0.1))',
                borderRadius: '24px',
                padding: '3rem',
                textAlign: 'center',
                position: 'relative',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <motion.div
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.05, 1]
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                style={{
                  width: '180px',
                  height: '180px',
                  background: 'linear-gradient(45deg, #F59E0B, #D97706)',
                  borderRadius: '24px',
                  margin: '0 auto 2rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3.5rem',
                  color: 'white',
                  boxShadow: '0 20px 40px rgba(245, 158, 11, 0.3)',
                  position: 'relative'
                }}
              >
                🔐
                {/* Security rings */}
                {[1, 2, 3].map((ring) => (
                  <motion.div
                    key={ring}
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.8, 0.2, 0.8]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      delay: ring * 0.5,
                      ease: "easeInOut"
                    }}
                    style={{
                      position: 'absolute',
                      width: `${100 + ring * 20}%`,
                      height: `${100 + ring * 20}%`,
                      border: '2px solid rgba(245, 158, 11, 0.3)',
                      borderRadius: '24px',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)'
                    }}
                  />
                ))}
              </motion.div>
              
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                style={{
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  marginBottom: '1rem',
                  color: 'var(--text-primary)',
                  background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Reset Your Password
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '1rem',
                  lineHeight: '1.6'
                }}
              >
                Don't worry! We'll help you get back to being productive in no time.
              </motion.p>
              
              {/* Security elements */}
              {[
                { icon: '🛡️', color: '#10B981', delay: 0 },
                { icon: '🔑', color: '#8B5CF6', delay: 1.5 },
                { icon: '✉️', color: '#3B82F6', delay: 3 }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  animate={{
                    y: [-8, 8, -8],
                    rotate: [0, 5, -5, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{
                    duration: 4 + index,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: item.delay
                  }}
                  style={{
                    position: 'absolute',
                    top: `${25 + index * 30}px`,
                    left: `${25 + index * 15}px`,
                    width: '48px',
                    height: '48px',
                    background: `linear-gradient(45deg, ${item.color}, ${item.color}dd)`,
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem',
                    boxShadow: `0 8px 16px ${item.color}40`
                  }}
                >
                  {item.icon}
                </motion.div>
              ))}
            </motion.div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-content">
        <motion.div 
          className="auth-left"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {getAnimationComponent()}
        </motion.div>
        
        <motion.div 
          className="auth-right"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
        >
          <motion.div 
            className="auth-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.4 }}
          >
            <div className="auth-header">
              <motion.h1 
                className="auth-title"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.4 }}
              >
                {title}
              </motion.h1>
              {subtitle && (
                <motion.p 
                  className="auth-subtitle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.4 }}
                >
                  {subtitle}
                </motion.p>
              )}
            </div>
            {children}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;