// api/items.js
import api from './axios';

export const createItem = (data) => api.post('/items', data).then((r) => r.data);

export const updateItem = (id, data) => api.put(`/items/${id}`, data).then((r) => r.data);

export const deleteItem = (id) => api.delete(`/items/${id}`).then((r) => r.data);

export const toggleItem = (id) => api.patch(`/items/${id}/toggle`).then((r) => r.data);

export const reorderItems = (orderedIds) =>
  api.patch('/items/reorder', { orderedIds }).then((r) => r.data);
