const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface URLResponse {
  short_code: string;
  original_url: string;
  short_url: string;
  created_at: string;
  expires_at: string | null;
  click_count: number;
}

export interface URLCreate {
  original_url: string;
  custom_code?: string;
  expires_in_seconds?: number;
}

export interface DailyClicks { date: string; count: number; }
export interface ClickDetail {
  clicked_at: string;
  ip_address: string | null;
  user_agent: string | null;
  referrer: string | null;
}
export interface URLStats {
  short_code: string;
  original_url: string;
  total_clicks: number;
  clicks_by_day: DailyClicks[];
  recent_clicks: ClickDetail[];
}

export interface HealthStatus { status: string; database: string; redis: string; }

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  createUrl: (data: URLCreate) =>
    apiFetch<URLResponse>('/api/v1/urls', { method: 'POST', body: JSON.stringify(data) }),
  getUrl: (code: string) => apiFetch<URLResponse>(`/api/v1/urls/${code}`),
  deleteUrl: (code: string) =>
    apiFetch<void>(`/api/v1/urls/${code}`, { method: 'DELETE' }),
  getAnalytics: (code: string) => apiFetch<URLStats>(`/api/v1/analytics/${code}`),
  getHealth: () => apiFetch<HealthStatus>('/health'),
};
