import { get } from './api';

const qs = (obj = {}) => {
  const p = new URLSearchParams();
  Object.keys(obj || {}).forEach(k => {
    if (obj[k] != null && obj[k] !== '') p.append(k, obj[k]);
  });
  const s = p.toString();
  return s ? `?${s}` : '';
};

const okWrapper = (data) => ({ ok: true, data });
const errWrapper = (err) => ({ ok: false, error: err });

export const getSummary = async (opts = {}) => {
  try {
    const res = await get(`/api/analytics/summary${qs(opts)}`);
    // `get` already returns the server response body (e.g. { ok: true, data: {...} })
    // so return it directly to avoid double-wrapping.
    return res;
  } catch (err) {
    console.error('getSummary error', err);
    return errWrapper(err.message || err);
  }
};

export const getSessions = async (opts = {}) => {
  try {
    const res = await get(`/api/analytics/sessions${qs(opts)}`);
    return res;
  } catch (err) {
    console.error('getSessions error', err);
    return errWrapper(err.message || err);
  }
};

export const exportSessionsLink = (opts = {}) => `/api/analytics/export${qs(opts)}`;

export default { getSummary, getSessions, exportSessionsLink };