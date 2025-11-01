import { get, post, put, del } from './api.js';

// Distraction API service functions
export const getDistractions = async () => {
  return await get('/api/distractions');
};

export const createDistraction = async (distractionData) => {
  return await post('/api/distractions', distractionData);
};

export const updateDistraction = async (id, updateData) => {
  return await put(`/api/distractions/${id}`, updateData);
};

export const deleteDistraction = async (id) => {
  return await del(`/api/distractions/${id}`);
};

export const getDistractionStats = async () => {
  return await get('/api/distractions/stats');
};

// Helper function to format distraction data
export const formatDistractionForAPI = (description, category = 'other', duration = 0, notes = '') => {
  return {
    description: description.trim(),
    category,
    duration: parseInt(duration) || 0,
    notes: notes.trim()
  };
};

// Helper function to calculate distraction duration
export const calculateDuration = (startTime, endTime = new Date()) => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  return Math.round((end - start) / (1000 * 60)); // Duration in minutes
};