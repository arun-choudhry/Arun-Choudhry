const apiConfig = {
  shopsphere: { port: 8081, url: import.meta.env.VITE_SHOPSPHERE_API_URL },
  taskflow: { port: 8082, url: import.meta.env.VITE_TASKFLOW_API_URL },
  medicare: { port: 8083, url: import.meta.env.VITE_MEDICARE_API_URL },
  learnloop: { port: 8084, url: import.meta.env.VITE_LEARNLOOP_API_URL },
  devpulse: { port: 8085, url: import.meta.env.VITE_DEVPULSE_API_URL },
  greenbasket: { port: 8086, url: import.meta.env.VITE_GREENBASKET_API_URL },
};

const publicReadRoutes = {
  shopsphere: ['/products'],
  medicare: ['/doctors'],
  learnloop: ['/courses', '/overview'],
  greenbasket: ['/produce'],
};

const tokenKey = (project) => `arun-showcase:${project}:email-v1:token`;
const userKey = (project) => `arun-showcase:${project}:email-v1:user`;

export function authToken(project) {
  return window.localStorage.getItem(tokenKey(project));
}

export function saveAuth(project, result) {
  window.localStorage.setItem(tokenKey(project), result.token);
  window.localStorage.setItem(userKey(project), JSON.stringify(result.user));
  window.dispatchEvent(new CustomEvent('demo-auth:changed', { detail: { project, user: result.user } }));
}

export function clearAuth(project) {
  window.localStorage.removeItem(tokenKey(project));
  window.localStorage.removeItem(userKey(project));
  window.dispatchEvent(new CustomEvent('demo-auth:changed', { detail: { project, user: null } }));
}

export function storedUser(project) {
  try { return JSON.parse(window.localStorage.getItem(userKey(project)) || 'null'); }
  catch { return null; }
}

function baseUrl(project) {
  const config = apiConfig[project];
  if (!config) throw new Error(`Unknown project API: ${project}`);
  return (config.url || `http://localhost:${config.port}`).replace(/\/$/, '') + '/api';
}

function isPublicRead(project, path, method = 'GET') {
  if (method.toUpperCase() !== 'GET') return false;
  return (publicReadRoutes[project] || []).some((route) => path === route || path.startsWith(`${route}/`));
}

export async function apiRequest(project, path, options = {}) {
  const { auth: explicitAuth, ...fetchOptions } = options;
  const auth = explicitAuth ?? !isPublicRead(project, path, fetchOptions.method || 'GET');
  const headers = new Headers(options.headers || {});
  const token = authToken(project);
  const usedToken = auth && !!token;
  if (auth && token) headers.set('Authorization', `Bearer ${token}`);
  if (fetchOptions.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  let response;
  try {
    response = await fetch(`${baseUrl(project)}${path}`, { ...fetchOptions, headers });
  } catch {
    throw new Error(`Can't reach ${project} API. Start its Spring Boot server and PostgreSQL first.`);
  }

  if (response.status === 401 && !path.startsWith('/auth/')) {
    if (!auth) throw new Error(`${project} rejected a public data request. Rebuild its API with docker compose up --build -d.`);
    if (usedToken) clearAuth(project);
    window.dispatchEvent(new CustomEvent('demo-auth:open', { detail: { project } }));
    const error = new Error(usedToken
      ? `The saved ${project} sign-in is no longer valid. Sign in again to load your saved data.`
      : 'Sign in is required for this account list. Verify your email first if you have just registered.');
    error.code = 'AUTH_REQUIRED';
    error.project = project;
    throw error;
  }
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = await response.json();
      message = payload.detail || payload.message || payload.error || message;
    } catch {}
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}
