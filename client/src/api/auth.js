// api/auth.js
import axios from 'axios';

export async function login(username, password) {
  const res = await axios.post('/api/auth/login', { username, password }, { withCredentials: true });
  return res.data; // { accessToken, user }
}

export async function logout() {
  await axios.post('/api/auth/logout', {}, { withCredentials: true });
}

export async function refreshToken() {
  const res = await axios.post('/api/auth/refresh', {}, { withCredentials: true });
  return res.data; // { accessToken, user }
}
