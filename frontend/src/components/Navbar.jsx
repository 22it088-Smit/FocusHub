import React, { useState, useContext, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeContext } from '../context/ThemeContext';
import Switch from 'react-switch';
import { FaSun, FaMoon, FaUserCircle, FaSignOutAlt, FaChevronDown, FaClock, FaTasks, FaChartLine } from 'react-icons/fa';
import { NavLink, useNavigate } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };
  
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center',
      width: '100%',
      position: 'sticky',
      top: '1rem',
      zIndex: 100,
    }}>
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass"
        style={{
          padding: '0.75rem 1.5rem',
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderRadius: '12px',
          width: '95%',
          maxWidth: '1100px',
        }}
      >
        {/* Logo */}
        <motion.div 
          whileHover={{ scale: 1.05 }}
          style={{ display: 'flex', alignItems: 'center' }}
        >
          <h2 style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.025em' }}>
            <span style={{ color: 'var(--primary-color)' }}>Focus</span>Flick
          </h2>
        </motion.div>

        {/* Navigation - always show so features/dashboard are accessible without login */}
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <NavLink to="/features" className={({ isActive }) => isActive ? 'active nav-link' : 'nav-link'}>
            <NavItem icon={<FaClock />} label="Features" />
          </NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active nav-link' : 'nav-link'}>
            <NavItem icon={<FaTasks />} label="Dashboard" />
          </NavLink>
          {/* gamification removed */}
          <NavLink to="/analytics" className={({ isActive }) => isActive ? 'active nav-link' : 'nav-link'}>
            <NavItem icon={<FaChartLine />} label="Analytics" />
          </NavLink>
        </div>
        
        {/* Right side - Theme toggle & user profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {/* Theme toggle */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Switch 
              checked={darkMode}
              onChange={toggleTheme}
              onColor="#5a74ed"
              offColor="#e2e8f0"
              checkedIcon={
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', paddingRight: 2 }}>
                  <FaMoon color="white" size={14} />
                </div>
              }
              uncheckedIcon={
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', paddingLeft: 2 }}>
                  <FaSun color="#dd6b20" size={14} />
                </div>
              }
              height={24}
              width={48}
              handleDiameter={20}
            />
          </div>
          
          {/* User Profile */}
          {user ? (
            <div style={{ position: 'relative' }} ref={dropdownRef}>
              <motion.div 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  cursor: 'pointer',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '50px',
                  backgroundColor: dropdownOpen ? 'var(--card-bg)' : 'var(--primary-transparent-10)',
                }}
                // Use fixed colors for hover state animation
                whileHover={{ 
                  backgroundColor: darkMode ? '#1f2937' : '#ffffff' 
                }}
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <div style={{ 
                  width: '36px', 
                  height: '36px', 
                  borderRadius: '50%', 
                  background: `linear-gradient(135deg, ${darkMode ? '#5a74ed' : '#4263eb'}, ${darkMode ? '#748ffc' : '#364fc7'})`,
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '0.75rem',
                  fontWeight: 600,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                  border: '2px solid rgba(255,255,255,0.2)'
                }}>
                  {getInitials(user.name)}
                </div>
                <span style={{ 
                  fontWeight: '500', 
                  color: 'var(--text-primary)',
                  maxWidth: '150px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {user.name}
                </span>
                
                {/* Dropdown indicator */}
                <motion.div
                  initial={{ rotate: 0 }}
                  animate={{ rotate: dropdownOpen ? 180 : 0 }}
                  style={{ marginLeft: '6px', display: 'flex', alignItems: 'center' }}
                >
                  <FaChevronDown size={12} color="var(--text-secondary)" />
                </motion.div>
              </motion.div>
              
              {/* Dropdown menu */}
              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      marginTop: '0.5rem',
                      backgroundColor: 'var(--card-bg)',
                      borderRadius: '8px',
                      boxShadow: 'var(--shadow)',
                      width: '240px',
                      overflow: 'hidden'
                    }}
                  >
                    <div style={{ 
                      padding: '1rem', 
                      borderBottom: '1px solid var(--border-color)',
                      background: 'var(--primary-transparent-10)'
                    }}>
                      <div style={{ 
                        fontSize: '0.875rem', 
                        color: 'var(--text-secondary)',
                        marginBottom: '4px'
                      }}>
                        Signed in as
                      </div>
                      <div style={{ 
                        fontWeight: '500', 
                        color: 'var(--text-primary)',
                        wordBreak: 'break-all'
                      }}>
                        {user.email}
                      </div>
                    </div>
                    <div>
                      <motion.button 
                        onClick={() => { 
                          setDropdownOpen(false);
                          navigate('/profile'); 
                        }}
                        whileHover={{ 
                          backgroundColor: darkMode ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.1)' 
                        }}
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          padding: '0.75rem 1rem',
                          width: '100%',
                          textAlign: 'left',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--text-primary)',
                          fontWeight: 500,
                          borderBottom: '1px solid var(--border-color)'
                        }}
                      >
                        <FaUserCircle style={{ marginRight: '0.75rem' }} />
                        View Profile
                      </motion.button>
                      <motion.button 
                        onClick={() => { onLogout(); navigate('/login'); }}
                        // Use fixed colors for hover animation
                        whileHover={{ 
                          backgroundColor: darkMode ? 'rgba(229, 62, 62, 0.06)' : 'rgba(229, 62, 62, 0.06)' 
                        }}
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          padding: '0.75rem 1rem',
                          width: '100%',
                          textAlign: 'left',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--error)',
                          fontWeight: 500
                        }}
                      >
                        <FaSignOutAlt style={{ marginRight: '0.75rem' }} />
                        Sign out
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <FaUserCircle size={24} color="var(--text-secondary)" />
            </div>
          )}
        </div>
      </motion.nav>
    </div>
  );
};

// Navigation Item component
const NavItem = ({ icon, label }) => {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '0.5rem 0.75rem',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'all 0.2s ease'
      }}
    >
      <div style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }}>
        {icon}
      </div>
      <span style={{ fontWeight: 500 }}>{label}</span>
    </motion.div>
  );
};

export default Navbar;