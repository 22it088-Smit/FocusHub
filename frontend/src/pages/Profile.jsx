import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { 
  getProfile, 
  updateProfile, 
  getActivity, 
  calculateLevelProgress, 
  formatJoinDate, 
  formatFocusTime 
} from '../services/profile';
import '../styles/profile.css';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const [profileData, activityData] = await Promise.all([
        getProfile(),
        getActivity(15)
      ]);
      
      // Check for API errors
      if (profileData?.ok === false) {
        toast.error(profileData.error || 'Failed to load profile data');
        return;
      }
      
      if (activityData?.ok === false) {
        console.warn('Failed to load activity data:', activityData.error);
        // Continue even if activity fails
      }
      
      setProfile(profileData);
      setActivity(activityData?.ok === false ? [] : activityData || []);
      setEditForm({
        name: profileData.name || '',
        username: profileData.username || '',
        bio: profileData.bio || '',
        avatar: profileData.avatar || '',
        social: profileData.social || {}
      });
    } catch (error) {
      toast.error('Failed to load profile data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const result = await updateProfile(editForm);
      
      if (result?.ok === false) {
        toast.error(result.error || 'Failed to update profile');
        return;
      }
      
      await fetchProfileData();
      setEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
      console.error(error);
    }
  };

  const handleCancel = () => {
    setEditForm({
      name: profile.name || '',
      username: profile.username || '',
      bio: profile.bio || '',
      avatar: profile.avatar || '',
      social: profile.social || {}
    });
    setEditing(false);
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-error">
        <p>Failed to load profile data</p>
      </div>
    );
  }

  const levelProgress = calculateLevelProgress(profile.xp, profile.level);

  return (
    <div className="profile-container">
      <div className="profile-header">
        <motion.div 
          className="profile-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="profile-avatar-section">
            <div className="avatar-container">
              <img 
                src={profile.avatar || '/api/placeholder/150/150'} 
                alt={profile.name}
                className="profile-avatar"
              />
              <div className="level-badge">
                <span>Lv.{profile.level}</span>
              </div>
            </div>
            
            <div className="profile-info">
              {!editing ? (
                <>
                  <h1 className="profile-name">{profile.name || 'Anonymous User'}</h1>
                  <p className="profile-username">@{profile.username}</p>
                  <p className="profile-email">{profile.email}</p>
                  <p className="profile-bio">{profile.bio || 'No bio added yet'}</p>
                  <div className="profile-meta">
                    <span className="join-date">Joined {formatJoinDate(profile.joined)}</span>
                    <span className="streak">🔥 {profile.streak} day streak</span>
                  </div>
                </>
              ) : (
                <div className="edit-form">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className="edit-input"
                  />
                  <input
                    type="text"
                    placeholder="Username"
                    value={editForm.username}
                    onChange={(e) => setEditForm({...editForm, username: e.target.value})}
                    className="edit-input"
                  />
                  <textarea
                    placeholder="Bio"
                    value={editForm.bio}
                    onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                    className="edit-textarea"
                  />
                  <input
                    type="url"
                    placeholder="Avatar URL"
                    value={editForm.avatar}
                    onChange={(e) => setEditForm({...editForm, avatar: e.target.value})}
                    className="edit-input"
                  />
                </div>
              )}
            </div>

            <div className="profile-actions">
              {!editing ? (
                <button 
                  className="edit-profile-btn"
                  onClick={() => setEditing(true)}
                >
                  Edit Profile
                </button>
              ) : (
                <div className="edit-actions">
                  <button className="save-btn" onClick={handleSaveProfile}>
                    Save
                  </button>
                  <button className="cancel-btn" onClick={handleCancel}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="profile-stats-section">
            <div className="xp-progress">
              <div className="xp-info">
                <span className="xp-text">{profile.xp} / {profile.nextLevelXp} XP</span>
                <span className="level-text">Level {profile.level}</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${levelProgress}%` }}
                ></div>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{profile.stats.completedTasks}</div>
                <div className="stat-label">Tasks Completed</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{formatFocusTime(profile.stats.totalFocusHours)}</div>
                <div className="stat-label">Focus Time</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{profile.stats.taskCompletionRate}%</div>
                <div className="stat-label">Completion Rate</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{profile.badges.length}</div>
                <div className="stat-label">Badges Earned</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="profile-content">
        <div className="content-grid">
          {/* Badges Section */}
          <motion.div 
            className="section-card badges-section"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h3 className="section-title">🏆 Badges</h3>
            <div className="badges-grid">
              {profile.badges.length > 0 ? (
                profile.badges.map((badge, index) => (
                  <div key={index} className="badge-item">
                    <div className="badge-icon">🎖️</div>
                    <span className="badge-name">{badge}</span>
                  </div>
                ))
              ) : (
                <p className="empty-state">No badges earned yet. Keep working to unlock achievements!</p>
              )}
            </div>
          </motion.div>

          {/* Achievements Section */}
          <motion.div 
            className="section-card achievements-section"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h3 className="section-title">🎯 Achievements</h3>
            <div className="achievements-list">
              {profile.achievements.length > 0 ? (
                profile.achievements.map((achievement, index) => (
                  <div key={index} className="achievement-item">
                    <span className="achievement-icon">✨</span>
                    <span className="achievement-name">{achievement}</span>
                  </div>
                ))
              ) : (
                <p className="empty-state">No achievements unlocked yet. Complete tasks and maintain streaks!</p>
              )}
            </div>
          </motion.div>

          {/* Recent Activity Section */}
          <motion.div 
            className="section-card activity-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h3 className="section-title">📈 Recent Activity</h3>
            <div className="activity-list">
              {activity.length > 0 ? (
                activity.map((item, index) => (
                  <div key={index} className="activity-item">
                    <div className="activity-icon">
                      {item.type === 'task_completed' ? '✅' : '🎯'}
                    </div>
                    <div className="activity-content">
                      <p className="activity-title">{item.title}</p>
                      <span className="activity-time">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-state">No recent activity. Start completing tasks and focus sessions!</p>
              )}
            </div>
          </motion.div>

          {/* Social Links Section */}
          <motion.div 
            className="section-card social-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <h3 className="section-title">🔗 Social Links</h3>
            <div className="social-links">
              {!editing ? (
                <>
                  {profile.social?.github && (
                    <a href={profile.social.github} target="_blank" rel="noopener noreferrer" className="social-link">
                      <span className="social-icon">🐙</span>
                      GitHub
                    </a>
                  )}
                  {profile.social?.linkedin && (
                    <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" className="social-link">
                      <span className="social-icon">💼</span>
                      LinkedIn
                    </a>
                  )}
                  {profile.social?.website && (
                    <a href={profile.social.website} target="_blank" rel="noopener noreferrer" className="social-link">
                      <span className="social-icon">🌐</span>
                      Website
                    </a>
                  )}
                  {(!profile.social?.github && !profile.social?.linkedin && !profile.social?.website) && (
                    <p className="empty-state">No social links added yet.</p>
                  )}
                </>
              ) : (
                <div className="social-edit">
                  <input
                    type="url"
                    placeholder="GitHub URL"
                    value={editForm.social.github || ''}
                    onChange={(e) => setEditForm({
                      ...editForm, 
                      social: {...editForm.social, github: e.target.value}
                    })}
                    className="social-input"
                  />
                  <input
                    type="url"
                    placeholder="LinkedIn URL"
                    value={editForm.social.linkedin || ''}
                    onChange={(e) => setEditForm({
                      ...editForm, 
                      social: {...editForm.social, linkedin: e.target.value}
                    })}
                    className="social-input"
                  />
                  <input
                    type="url"
                    placeholder="Website URL"
                    value={editForm.social.website || ''}
                    onChange={(e) => setEditForm({
                      ...editForm, 
                      social: {...editForm.social, website: e.target.value}
                    })}
                    className="social-input"
                  />
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;