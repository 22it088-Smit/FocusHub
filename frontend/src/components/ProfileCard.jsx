import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getProfile, calculateLevelProgress, formatFocusTime } from '../services/profile';
import '../styles/profileCard.css';

const ProfileCard = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const profileData = await getProfile();
      setProfile(profileData);
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <motion.div 
        className="profile-card-container loading"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="profile-card-loading">
          <div className="loading-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </motion.div>
    );
  }

  if (!profile) {
    return (
      <motion.div 
        className="profile-card-container error"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p>Failed to load profile</p>
      </motion.div>
    );
  }

  const levelProgress = calculateLevelProgress(profile.xp, profile.level);

  return (
    <motion.div 
      className="profile-card-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar-small">
            <img 
              src={profile.avatar || '/api/placeholder/80/80'} 
              alt={profile.name}
              className="avatar-image"
            />
            <div className="level-badge-small">
              <span>Lv.{profile.level}</span>
            </div>
          </div>
          
          <div className="profile-info-small">
            <h3 className="profile-name-small">{profile.name || 'Anonymous User'}</h3>
            <p className="profile-username-small">@{profile.username}</p>
            <div className="profile-streak">
              <span>🔥 {profile.streak} day streak</span>
            </div>
          </div>
        </div>

        <div className="profile-stats-quick">
          <div className="xp-progress-small">
            <div className="xp-info-small">
              <span className="xp-text-small">{profile.xp} XP</span>
              <span className="level-text-small">Level {profile.level}</span>
            </div>
            <div className="progress-bar-small">
              <div 
                className="progress-fill-small"
                style={{ width: `${levelProgress}%` }}
              ></div>
            </div>
          </div>

          <div className="quick-stats">
            <div className="quick-stat">
              <span className="stat-value-small">{profile.stats.completedTasks}</span>
              <span className="stat-label-small">Tasks</span>
            </div>
            <div className="quick-stat">
              <span className="stat-value-small">{formatFocusTime(profile.stats.totalFocusHours)}</span>
              <span className="stat-label-small">Focus</span>
            </div>
            <div className="quick-stat">
              <span className="stat-value-small">{profile.badges.length}</span>
              <span className="stat-label-small">Badges</span>
            </div>
          </div>
        </div>

        <div className="profile-actions-small">
          <Link to="/profile" className="view-profile-btn">
            View Full Profile
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ProfileCard;