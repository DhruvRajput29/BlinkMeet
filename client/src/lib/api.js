
const TOKEN_KEY = "blinkmeet_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };

  // Let the browser set the multipart boundary for FormData.
  if (isFormData) {
    delete headers["Content-Type"];
    delete headers["content-type"];
  }

  // Do not attach an existing BlinkMeet session token
  // to the Google authentication endpoint.
  const isGoogleLogin = path === "/auth/google";

  if (token && !isGoogleLogin) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(
      data.error || `Request failed with status ${res.status}.`
    );

    error.status = res.status;
    error.data = data;

    throw error;
  }

  return data;
}
