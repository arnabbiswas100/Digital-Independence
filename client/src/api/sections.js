// api/sections.js
import api from './axios';

export const createSection = (data) => api.post('/sections', data).then((r) => r.data);

export const updateSection = (id, data) => api.put(`/sections/${id}`, data).then((r) => r.data);

export const deleteSection = (id) => api.delete(`/sections/${id}`).then((r) => r.data);

export const reorderSections = (orderedIds) =>
  api.patch('/sections/reorder', { orderedIds }).then((r) => r.data);
