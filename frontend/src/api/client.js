
const BASE = 'http://localhost:3000';

export const TOKEN_KEY = 'ziven_token';

let onUnauthorized = () => {};

export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem(TOKEN_KEY);

  let res;

  console.log('PETICIÓN:', BASE + path); // AQUÍ

  try {
    res = await fetch(BASE + path,  {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor.');
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && token) {
      onUnauthorized();
    }

    const mensaje =
      data?.error?.message ||
      data?.error ||
      data?.message ||
      `Error ${res.status}`;

    throw new Error(
      typeof mensaje === 'string' ? mensaje : `Error ${res.status}`
    );
  }

  return data;
}
