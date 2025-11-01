import { get, post } from './api.js';

// Gamification API service functions
export const getGamificationStats = async () => {
  return await get('/api/gamification');
};

export const updateProgress = async (progressData) => {
  return await post('/api/gamification/progress', progressData);
};

export const getAllBadges = async () => {
  return await get('/api/gamification/badges');
};

export const getLeaderboard = async () => {
  return await get('/api/gamification/leaderboard');
};

// Helper functions for gamification logic
export const calculateLevel = (xp) => {
  return Math.floor(xp / 100) + 1;
};

export const getXpForNextLevel = (currentXp) => {
  const currentLevel = calculateLevel(currentXp);
  return (currentLevel * 100) - currentXp;
};

export const getProgressPercentage = (currentXp) => {
  const levelXp = currentXp % 100;
  return (levelXp / 100) * 100;
};

// Award points based on activity type
export const awardPoints = async (activityType, data = {}) => {
  let points = 0;
  let xp = 0;
  let badge = null;
  let achievement = null;

  switch (activityType) {
    case 'focus_session':
      points = 10;
      xp = 15;
      if (data.isFirst) badge = 'first_focus';
      break;
    case 'task_completed':
      points = 5;
      xp = 8;
      if (data.count === 10) badge = 'tasks_10';
      break;
    case 'habit_logged':
      points = 3;
      xp = 5;
      if (data.streak === 30) badge = 'habit_30';
      break;
    case 'streak_achieved':
      points = data.streak * 2;
      xp = data.streak * 3;
      if (data.streak === 7) badge = 'streak_7';
      break;
    default:
      break;
  }

  if (points > 0 || xp > 0) {
    return await updateProgress({
      points,
      xp,
      badge,
      achievement,
      streak: data.streak || 0
    });
  }
  return null;
};