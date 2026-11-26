// One small helper for every call to our REST API.
// - adds the login token
// - turns the JSON body into a JS object
// - throws an ApiError with a friendly message when something goes wrong

export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.status = status;
    // Turn [{ field, message }] into { field: message } so forms can show it under each input
    this.fieldErrors = Object.fromEntries(details.map((d) => [d.field, d.message]));
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    // fetch only throws when the server can't be reached at all
    throw new ApiError('Cannot reach the server. Is the backend running?', 0);
  }

  const data = await res.json().catch(() => ({})); // empty or non-JSON body -> {}
  if (!res.ok) {
    // Session expired or invalid: tell the app to log out
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:expired'));
    throw new ApiError(data.error || `Request failed (${res.status})`, res.status, data.details);
  }
  return data;
}
