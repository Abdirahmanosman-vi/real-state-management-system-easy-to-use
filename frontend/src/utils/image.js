import { API_BASE_URL } from '../api/axios';

export const resolveImage = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}${path}`;
};
