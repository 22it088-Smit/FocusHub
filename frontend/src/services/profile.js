import { get, put } from './api';

// Get user profile
export const getProfile = async () => {
  return await get('/api/profile');
};

// Update user profile
export const updateProfile = async (profileData) => {
  return await put('/api/profile', profileData);
};

// Get user activity
export const getActivity = async (limit = 10) => {
  return await get(`/api/profile/activity?limit=${limit}`);
};

// Helper functions for profile calculations
export const calculateLevelProgress = (xp, level) => {
  const currentLevelXp = (level - 1) * 300;
  const nextLevelXp = level * 300;
  const progress = ((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100;
  return Math.max(0, Math.min(100, progress));
};

export const formatJoinDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

export const formatFocusTime = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
};