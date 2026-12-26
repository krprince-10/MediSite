const API_BASE = import.meta.env.VITE_API_URL || '';

export function getToken() {
  return localStorage.getItem('jak_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('jak_token', token);
  else localStorage.removeItem('jak_token');
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: isFormData
      ? options.body
      : options.body !== undefined && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data;
}

export const STORE_ADDRESS = {
  name: 'Jan Aushadhi Kendra — Jamalpur',
  line: 'Rampur Basti, Jamalpur',
  city: 'Jamalpur',
  district: 'Munger',
  state: 'Bihar',
  pinCode: '811214',
  full: 'Rampur Basti, Jamalpur, Dist. Munger, Bihar – 811214',
  helpline: '1800-180-8080',
};
