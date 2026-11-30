const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/$/, '');

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    });
  } catch {
    throw new Error(`Tidak dapat terhubung ke server (${API_URL}). Periksa koneksi dan alamat API.`);
  }
  const payload = response.status === 204 ? undefined : await response.json();
  if (!response.ok) throw new Error(payload?.error || `Request gagal (${response.status})`);
  return payload as T;
}

export type ApiDiary = {
  id: number | string;
  title: string;
  body: string;
  mood: string;
  liked: boolean;
  created_at: string;
};

export const searchDiaries = (search: string) => request<ApiDiary[]>(`/api/diaries?search=${encodeURIComponent(search)}`);
export const updateDiary = (id: number | string, values: Partial<Pick<ApiDiary, 'title' | 'body' | 'mood' | 'liked'>>) =>
  request<ApiDiary>(`/api/diaries/${encodeURIComponent(String(id))}`, { method: 'PUT', body: JSON.stringify(values) });
export const deleteDiary = (id: number | string) =>
  request<void>(`/api/diaries/${encodeURIComponent(String(id))}`, { method: 'DELETE' });
