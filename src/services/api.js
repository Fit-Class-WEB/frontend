const backendUrl = (import.meta.env.VITE_API_URL?.trim() || 'http://localhost:5000').replace(/\/+$/, '');
const baseUrl = backendUrl.endsWith('/api') ? backendUrl : backendUrl + '/api';
export const tokenKey = 'fitclass-session';

export async function api(path, { method = 'GET', body, signal } = {}) {
  const token = localStorage.getItem(tokenKey);
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(baseUrl + path, { method, headers, body: JSON.stringify(body), signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Could not connect to FitClass. Check that the backend is running.');
  }
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    if (response.status === 401 && token && !['/auth/login', '/auth/register'].includes(path)
        && localStorage.getItem(tokenKey) === token) {
      localStorage.removeItem(tokenKey);
      window.dispatchEvent(new Event('fitclass-session-ended'));
    }
    throw Object.assign(new Error(data?.message || 'Something went wrong.'), { status: response.status });
  }
  return data;
}
