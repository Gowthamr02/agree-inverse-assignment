import { apiFetch, tokenStore } from './api.js';

export async function login(email, password) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });
  tokenStore.set(data.token);
  return data.user;
}

export async function fetchMe() {
  const data = await apiFetch('/auth/me');
  return data.user;
}

export function logout() {
  tokenStore.clear();
}
