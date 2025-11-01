import React, { useEffect, useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Player } from '@lottiefiles/react-lottie-player';
import { FaClock, FaTasks, FaChartLine, FaFire, FaRocket, FaTarget, FaBolt, FaPlay, FaArrowRight, FaCheck, FaStar, FaCode, FaBrain } from 'react-icons/fa';
import CountUp from 'react-countup';
import { NavLink } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';
import ParticlesBackground from '../components/ParticlesBackground';
import codingAnimation from '../assets/coding-animation.json';
import productivityAnimation from '../assets/productivity-animation.json';

const Home = ({ user }) => {
  const { darkMode } = useContext(ThemeContext);
  const [currentFeature, setCurrentFeature] = useState(0);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  
  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Senior Developer at TechCorp",
      text: "FocusFlick transformed my coding sessions. I've increased my productivity by 40% in just 2 months!",
      avatar: "SC"
    },
    {
      name: "Marcus Johnson", 
      role: "Full-stack Engineer",
      text: "The habit tracking feature is amazing. I've maintained a 45-day coding streak thanks to FocusFlick!",
      avatar: "MJ"
    },
    {
      name: "Elena Rodriguez",
      role: "Tech Lead at StartupX", 
      text: "Perfect balance of simplicity and power. My team's focus sessions have never been more effective.",
      avatar: "ER"
    }
  ];

  const features = [
    {
      icon: <FaClock />,
      title: "Smart Focus Timer",
      description: "Pomodoro-style sessions with intelligent break recommendations based on your productivity patterns.",
      color: "var(--primary-color)"
    },
    {
      icon: <FaTasks />,
      title: "Task Management",
      description: "Organize development tasks with priorities, tags, and seamless focus session integration.",
      color: "var(--success)"
    },
    {
      icon: <FaFire />,
      title: "Habit Building",
      description: "Build consistent coding habits with streak tracking and personalized milestone celebrations.",
      color: "var(--warning)"
    },
    {
      icon: <FaChartLine />,
      title: "Analytics Dashboard", 
      description: "Deep insights into your productivity patterns, focus trends, and performance metrics.",
      color: "var(--info-color)"
    }
  ];

  // Auto-rotate features every 4 seconds
  useEffect(() => {
    const featureInterval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 4000);
    return () => clearInterval(featureInterval);
  }, [features.length]);

  // Auto-rotate testimonials every 6 seconds
  useEffect(() => {
    const testimonialInterval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(testimonialInterval);
  }, [testimonials.length]);

  // Mock data for the dashboard
  const mockStats = {
    focusHours: 156,
    tasksCompleted: 243,
    currentStreak: 12,
    productivity: 92
  };

  return (
    <div className="home-page" style={{ position: 'relative', overflow: 'hidden', minHeight: '100vh' }}>
      {/* Particles Background */}
      <ParticlesBackground />
      
      {/* Background Elements */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `
          radial-gradient(circle at 20% 10%, rgba(${darkMode ? '90, 116, 237' : '66, 99, 235'}, 0.1) 0%, transparent 50%),
          radial-gradient(circle at 80% 90%, rgba(${darkMode ? '90, 116, 237' : '66, 99, 235'}, 0.1) 0%, transparent 50%)
        `,
        zIndex: 0
      }} />
      
      {/* Main Content */}
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="hero-section"
          style={{ 
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '4rem',
            alignItems: 'center',
            padding: '4rem 1rem',
            minHeight: '80vh'
          }}
        >
          {/* Left Side - Text Content */}
          <div style={{ textAlign: 'left' }}>
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'rgba(var(--primary-rgb), 0.1)',
                padding: '0.5rem 1rem',
                borderRadius: '50px',
                marginBottom: '1.5rem',
                fontSize: '0.9rem',
                color: 'var(--primary-color)',
                fontWeight: 600
              }}
            >
              <FaBolt size={14} />
              #1 Developer Productivity Tool
            </motion.div>

            <motion.h1 
              className="gradient-text"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              style={{ 
                fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                fontWeight: 800,
                marginBottom: '1.5rem',
                lineHeight: 1.1
              }}
            >
              Master Your
              <br />
              <span style={{ color: 'var(--primary-color)' }}>Focus</span> & Build
              <br />
              Coding <span style={{ color: 'var(--success)' }}>Habits</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              style={{ 
                fontSize: '1.25rem',
                margin: '0 0 2.5rem 0',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                maxWidth: '500px'
              }}
            >
              Join thousands of developers who've transformed their coding workflow with 
              smart focus tracking, habit building, and productivity insights.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              style={{ 
                display: 'flex',
                gap: '1rem',
                flexWrap: 'wrap',
                alignItems: 'center',
                marginBottom: '2rem'
              }}
            >
              <NavLink to="/signup">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    background: 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))',
                    color: 'white',
                    border: 'none',
                    padding: '1rem 2rem',
                    borderRadius: '12px',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 4px 20px rgba(var(--primary-rgb), 0.3)'
                  }}
                >
                  <FaPlay size={14} />
                  Start Free Trial
                </motion.button>
              </NavLink>
              
              <NavLink to="/features">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    background: 'transparent',
                    color: 'var(--text-primary)',
                    border: '2px solid var(--border-color)',
                    padding: '1rem 2rem',
                    borderRadius: '12px',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  Learn More
                  <FaArrowRight size={14} />
                </motion.button>
              </NavLink>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.8 }}
              style={{
                display: 'flex',
                gap: '2rem',
                alignItems: 'center',
                fontSize: '0.9rem',
                color: 'var(--text-secondary)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ color: 'var(--success)' }}>
                  {[...Array(5)].map((_, i) => (
                    <FaStar key={i} size={12} />
                  ))}
                </div>
                <span>4.9/5 Rating</span>
              </div>
              <div>10K+ Happy Developers</div>
            </motion.div>
          </div>

          {/* Right Side - Animation */}
          <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.7, type: "spring", stiffness: 150, damping: 20 }}
            style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              position: 'relative'
            }}
          >
            <div style={{
              position: 'relative',
              background: `linear-gradient(135deg, 
                rgba(var(--primary-rgb), 0.1), 
                rgba(var(--primary-rgb), 0.05))`,
              borderRadius: '50%',
              padding: '2rem',
              boxShadow: '0 20px 40px rgba(var(--primary-rgb), 0.1)'
            }}>
              <Player
                autoplay
                loop
                src={codingAnimation}
                style={{ height: '400px', width: '400px' }}
                background="transparent"
                speed={0.8}
              />
            </div>
          </motion.div>
        </motion.section>

        {/* Quick Stats */}
        <motion.section
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
          style={{ marginBottom: '6rem', padding: '0 1rem' }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            style={{ textAlign: 'center', marginBottom: '3rem' }}
          >
            <h2 style={{ 
              fontSize: 'clamp(2rem, 4vw, 2.5rem)',
              marginBottom: '1rem',
              background: 'linear-gradient(135deg, var(--primary-color), var(--success))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 700
            }}>
              Join the Productivity Revolution
            </h2>
            <p style={{ 
              fontSize: '1.1rem', 
              color: 'var(--text-secondary)',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              See what developers worldwide are achieving with FocusFlick
            </p>
          </motion.div>
          
          <div className="glass" style={{ 
            padding: '2.5rem',
            borderRadius: '20px'
          }}>
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '2rem',
            }}>
              <StatCard 
                icon={<FaClock />}
                title="Focus Hours This Month"
                value={mockStats.focusHours}
                unit="hrs"
                color="var(--primary-color)"
                delay={1.4}
              />
              <StatCard 
                icon={<FaTasks />}
                title="Tasks Completed"
                value={mockStats.tasksCompleted}
                unit=""
                color="var(--success)"
                delay={1.5}
              />
              <StatCard 
                icon={<FaFire />}
                title="Current Streak"
                value={mockStats.currentStreak}
                unit="days"
                color="var(--warning)"
                delay={1.6}
              />
              <StatCard 
                icon={<FaChartLine />}
                title="Productivity Score"
                value={mockStats.productivity}
                unit="%"
                color="var(--info-color)"
                delay={1.7}
              />
            </div>
          </div>
        </motion.section>

        {/* Features Section */}
        <motion.section
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.8 }}
          style={{ marginBottom: '6rem', padding: '0 1rem' }}
        >
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ 
              fontSize: 'clamp(2rem, 4vw, 2.5rem)',
              marginBottom: '1rem',
              fontWeight: 700
            }}>
              Powerful Features for Developers
            </h2>
            <p style={{ 
              fontSize: '1.1rem', 
              color: 'var(--text-secondary)',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Everything you need to master focus, build habits, and boost productivity
            </p>
          </div>

          <div style={{ 
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '4rem',
            alignItems: 'center',
            marginBottom: '4rem'
          }}>
            {/* Interactive Feature Cards */}
            <div style={{ order: darkMode ? 1 : 0 }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentFeature}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 30 }}
                  transition={{ duration: 0.5 }}
                >
                  <InteractiveFeatureCard
                    {...features[currentFeature]}
                    isActive={true}
                  />
                </motion.div>
              </AnimatePresence>
              
              {/* Feature Navigation */}
              <div style={{ 
                display: 'flex', 
                gap: '0.5rem', 
                marginTop: '2rem',
                justifyContent: 'center'
              }}>
                {features.map((_, index) => (
                  <motion.button
                    key={index}
                    onClick={() => setCurrentFeature(index)}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      border: 'none',
                      background: index === currentFeature 
                        ? 'var(--primary-color)' 
                        : 'var(--border-color)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Productivity Animation */}
            <motion.div 
              initial={{ scale: 0, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ delay: 2, type: "spring", stiffness: 150, damping: 20 }}
              style={{ 
                display: 'flex', 
                justifyContent: 'center',
                position: 'relative'
              }}
            >
              <div style={{
                position: 'relative',
                background: `linear-gradient(135deg, 
                  rgba(var(--success-rgb), 0.1), 
                  rgba(var(--success-rgb), 0.05))`,
                borderRadius: '50%',
                padding: '2rem',
                boxShadow: '0 20px 40px rgba(var(--success-rgb), 0.1)'
              }}>
                <Player
                  autoplay
                  loop
                  src={productivityAnimation}
                  style={{ height: '350px', width: '350px' }}
                  background="transparent"
                  speed={1}
                />
              </div>
            </motion.div>
          </div>

          {/* All Features Grid */}
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem',
            marginTop: '4rem'
          }}>
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.2 + (index * 0.1), duration: 0.6 }}
              >
                <FeatureCard 
                  {...feature}
                  isCompact={true}
                />
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Testimonials Section */}
        <motion.section
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.6, duration: 0.8 }}
          style={{ marginBottom: '6rem', textAlign: 'center', padding: '0 1rem' }}
        >
          <h2 style={{ 
            fontSize: 'clamp(2rem, 4vw, 2.5rem)',
            marginBottom: '1rem',
            fontWeight: 700
          }}>
            Trusted by Developers Worldwide
          </h2>
          <p style={{ 
            fontSize: '1.1rem', 
            color: 'var(--text-secondary)',
            maxWidth: '600px',
            margin: '0 auto 3rem'
          }}>
            See what our community has to say about their productivity journey
          </p>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentTestimonial}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.95 }}
              transition={{ duration: 0.6 }}
              className="glass"
              style={{ 
                maxWidth: '700px', 
                margin: '0 auto',
                padding: '3rem 2rem',
                borderRadius: '20px',
                position: 'relative'
              }}
            >
              <div style={{
                position: 'absolute',
                top: '-20px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'var(--primary-color)',
                color: 'white',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem'
              }}>
                "
              </div>
              
              <blockquote style={{ 
                fontSize: '1.3rem', 
                lineHeight: 1.6,
                marginBottom: '2rem',
                fontStyle: 'italic',
                color: 'var(--text-primary)'
              }}>
                {testimonials[currentTestimonial].text}
              </blockquote>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--primary-color), var(--success))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '1.1rem'
                }}>
                  {testimonials[currentTestimonial].avatar}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                    {testimonials[currentTestimonial].name}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {testimonials[currentTestimonial].role}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Testimonial indicators */}
          <div style={{ 
            display: 'flex', 
            gap: '0.5rem', 
            marginTop: '2rem',
            justifyContent: 'center'
          }}>
            {testimonials.map((_, index) => (
              <motion.button
                key={index}
                onClick={() => setCurrentTestimonial(index)}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  border: 'none',
                  background: index === currentTestimonial 
                    ? 'var(--primary-color)' 
                    : 'var(--border-color)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              />
            ))}
          </div>
        </motion.section>

        {/* CTA Section */}
        <motion.section
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3, duration: 0.8 }}
          style={{ marginBottom: '4rem', textAlign: 'center', padding: '0 1rem' }}
        >
          <div 
            className="glass"
            style={{
              padding: '4rem 2rem',
              borderRadius: '20px',
              background: `linear-gradient(135deg, 
                rgba(var(--primary-rgb), 0.1), 
                rgba(var(--success-rgb), 0.1))`,
              border: '2px solid var(--primary-color)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <h2 style={{ 
              fontSize: 'clamp(2rem, 4vw, 3rem)',
              marginBottom: '1rem',
              fontWeight: 700
            }}>
              Explore Features Directly
            </h2>
            <p style={{ 
              fontSize: '1.2rem', 
              color: 'var(--text-secondary)',
              maxWidth: '600px',
              margin: '0 auto 2.5rem'
            }}>
              For faculty demo: Click below to visit each feature page directly.
            </p>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '2rem',
              flexWrap: 'wrap',
              fontSize: '1.1rem',
              color: 'var(--primary-color)'
            }}>
              <NavLink to="/focus-timer" style={{ textDecoration: 'none', color: 'var(--primary-color)', fontWeight: 600 }}>
                Focus Timer
              </NavLink>
              <NavLink to="/habit-tracker" style={{ textDecoration: 'none', color: 'var(--primary-color)', fontWeight: 600 }}>
                Habit Tracker
              </NavLink>
              <NavLink to="/task-manager" style={{ textDecoration: 'none', color: 'var(--primary-color)', fontWeight: 600 }}>
                Task Manager
              </NavLink>
              <NavLink to="/analytics" style={{ textDecoration: 'none', color: 'var(--primary-color)', fontWeight: 600 }}>
                Analytics
              </NavLink>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ icon, title, value, unit, color, delay = 0 }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.6, type: "spring", stiffness: 200 }}
      whileHover={{ 
        y: -8, 
        scale: 1.02,
        boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
        transition: { duration: 0.2 }
      }}
      style={{ 
        background: 'var(--card-bg)',
        borderRadius: '16px',
        padding: '2rem 1.5rem',
        textAlign: 'center',
        boxShadow: 'var(--shadow)',
        border: '1px solid var(--border-color)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Background accent */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        background: color
      }} />
      
      <motion.div 
        whileHover={{ scale: 1.1, rotate: 5 }}
        style={{ 
          fontSize: '2.5rem',
          color: color,
          marginBottom: '1rem',
          display: 'flex',
          justifyContent: 'center'
        }}
      >
        {icon}
      </motion.div>
      <h3 style={{ 
        fontSize: '0.95rem', 
        marginBottom: '1rem',
        color: 'var(--text-secondary)',
        fontWeight: 500,
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>
        {title}
      </h3>
      <div style={{ 
        fontSize: '2.5rem',
        fontWeight: 800,
        color: color,
        lineHeight: 1
      }}>
        <CountUp end={value} duration={2.5} delay={delay} />
        <span style={{ fontSize: '1.2rem', marginLeft: '4px', fontWeight: 600 }}>
          {unit}
        </span>
      </div>
    </motion.div>
  );
};

// Feature Card Component
const FeatureCard = ({ title, description, icon, color, isCompact = false }) => {
  return (
    <motion.div 
      whileHover={{ 
        y: -8, 
        scale: 1.02,
        boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
        transition: { duration: 0.2 }
      }}
      className="card"
      style={{ 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        transition: 'all 0.3s ease',
        padding: isCompact ? '1.5rem' : '2rem',
        borderRadius: '16px',
        border: '1px solid var(--border-color)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Background accent */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        background: color
      }} />
      
      <motion.div 
        whileHover={{ scale: 1.1, rotate: 5 }}
        style={{ 
          width: isCompact ? '50px' : '60px',
          height: isCompact ? '50px' : '60px',
          borderRadius: '16px',
          backgroundColor: `${color}15`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1.5rem',
          color: color,
          fontSize: isCompact ? '1.5rem' : '1.75rem',
          boxShadow: `0 4px 12px ${color}20`
        }}
      >
        {icon}
      </motion.div>
      <h3 style={{ 
        marginBottom: '1rem',
        fontSize: isCompact ? '1.1rem' : '1.25rem',
        fontWeight: 600
      }}>
        {title}
      </h3>
      <p style={{ 
        color: 'var(--text-secondary)', 
        fontSize: '0.95rem',
        lineHeight: 1.6,
        margin: 0
      }}>
        {description}
      </p>
    </motion.div>
  );
};

// Interactive Feature Card Component
const InteractiveFeatureCard = ({ title, description, icon, color, isActive }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass"
      style={{ 
        padding: '3rem',
        borderRadius: '20px',
        border: `2px solid ${isActive ? color : 'var(--border-color)'}`,
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Animated background */}
      <motion.div
        animate={{
          background: isActive 
            ? `linear-gradient(135deg, ${color}10, ${color}05)` 
            : 'transparent'
        }}
        transition={{ duration: 0.5 }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: -1
        }}
      />
      
      <motion.div 
        animate={{ 
          scale: isActive ? 1.1 : 1,
          rotate: isActive ? 10 : 0
        }}
        transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
        style={{ 
          width: '80px',
          height: '80px',
          borderRadius: '20px',
          backgroundColor: `${color}15`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '2rem',
          color: color,
          fontSize: '2rem',
          boxShadow: `0 8px 25px ${color}20`
        }}
      >
        {icon}
      </motion.div>
      
      <h3 style={{ 
        marginBottom: '1.5rem',
        fontSize: '1.75rem',
        fontWeight: 700,
        color: isActive ? color : 'var(--text-primary)'
      }}>
        {title}
      </h3>
      <p style={{ 
        color: 'var(--text-secondary)', 
        fontSize: '1.1rem',
        lineHeight: 1.7,
        margin: 0
      }}>
        {description}
      </p>
      
      {/* Action indicator */}
      <motion.div
        animate={{ x: isActive ? 0 : -20, opacity: isActive ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{
          position: 'absolute',
          bottom: '2rem',
          right: '2rem',
          background: color,
          color: 'white',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1rem'
        }}
      >
        <FaArrowRight />
      </motion.div>
    </motion.div>
  );
};

export default Home;