import { BACKEND_URL } from './env';

export const fetchFromBackend = async <T>(endpoint: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(`${BACKEND_URL}${endpoint}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Помилка бекенду (${res.status}): ${errorBody}`);
  }

  return res.json();
};

