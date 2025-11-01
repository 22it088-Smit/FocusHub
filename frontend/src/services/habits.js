import { get as apiGet, post as apiPost, patch as apiPatch, del as apiDel } from './api';

const okWrapper = (data) => ({ ok: true, json: async () => data });
const errWrapper = (err) => ({ ok: false, error: err });

export const getHabits = async () => {
  try {
    // call backend route under /api
    const res = await apiGet('/api/habits');
    if (Array.isArray(res)) return okWrapper(res);
    if (res && Array.isArray(res.habits)) return okWrapper(res.habits);
    return errWrapper(res || 'Invalid response from server');
  } catch (err) {
    console.error('getHabits error', err);
    return errWrapper(err.message || err);
  }
};

export const getHabit = async (habitId) => {
  try {
    const res = await apiGet(`/api/habits/${habitId}`);
    if (res && (res._id || res.id)) return okWrapper(res);
    return errWrapper(res || 'Invalid response from server');
  } catch (err) {
    console.error('getHabit error', err);
    return errWrapper(err.message || err);
  }
};

export const createHabit = async (habitData) => {
  try {
    const res = await apiPost('/api/habits', habitData);
    if (res && (res._id || res.id)) return okWrapper(res);
    return errWrapper(res || 'Failed to create habit');
  } catch (err) {
    console.error('createHabit error', err);
    return errWrapper(err.message || err);
  }
};

export const updateHabit = async (habitId, habitData) => {
  try {
    const res = await apiPatch(`/api/habits/${habitId}`, habitData);
    if (res && (res._id || res.id)) return okWrapper(res);
    return errWrapper(res || 'Failed to update habit');
  } catch (err) {
    console.error('updateHabit error', err);
    return errWrapper(err.message || err);
  }
};

export const deleteHabit = async (habitId) => {
  try {
    const res = await apiDel(`/api/habits/${habitId}`);
    if (res && (res.message || res.ok)) return okWrapper(res);
    return errWrapper(res || 'Failed to delete habit');
  } catch (err) {
    console.error('deleteHabit error', err);
    return errWrapper(err.message || err);
  }
};

export const toggleHabitDate = async (habitId, date) => {
  try {
    const res = await apiPost(`/api/habits/${habitId}/toggle`, { date });
    if (res && (res._id || res.id)) return okWrapper(res);
    return errWrapper(res || 'Failed to toggle habit date');
  } catch (err) {
    console.error('toggleHabitDate error', err);
    return errWrapper(err.message || err);
  }
};

export const getHabitHistory = async (habitId, from, to) => {
  try {
    const qs = [];
    if (from) qs.push(`from=${encodeURIComponent(from)}`);
    if (to) qs.push(`to=${encodeURIComponent(to)}`);
    const path = `/api/habits/${habitId}/history${qs.length ? `?${qs.join('&')}` : ''}`;
    const res = await apiGet(path);
    if (Array.isArray(res)) return okWrapper(res);
    return errWrapper(res || 'Failed to get history');
  } catch (err) {
    console.error('getHabitHistory error', err);
    return errWrapper(err.message || err);
  }
};