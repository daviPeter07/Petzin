import { apiBasePath } from '@/config/api';
import { toApiError, type ApiResponse } from '@/schemas/base';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type QueryParams = Record<string, string | number | boolean | null | undefined>;

function toQueryString(params?: QueryParams) {
  if (!params) return '';
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

class ApiClient {
  private baseUrl = apiBasePath;

  private async request<T>(
    method: Method,
    url: string,
    options: {
      params?: QueryParams;
      data?: unknown;
      signal?: AbortSignal;
    } = {},
  ): Promise<ApiResponse<T>> {
    const { params, data, signal } = options;
    // FormData (file uploads) sets its own multipart boundary; everything else is JSON.
    const isForm = data instanceof FormData;
    const response = await fetch(
      `${this.baseUrl}${url}${toQueryString(params)}`,
      {
        method,
        signal,
        headers:
          data === undefined || isForm
            ? { Accept: 'application/json' }
            : {
                Accept: 'application/json',
                'Content-Type': 'application/json',
              },
        body:
          data === undefined ? undefined : isForm ? data : JSON.stringify(data),
      },
    );

    const payload = await parseBody(response);
    if (!response.ok) throw toApiError(response.status, payload);
    return { data: payload as T };
  }

  get<T>(url: string, params?: QueryParams, signal?: AbortSignal) {
    return this.request<T>('GET', url, { params, signal });
  }

  post<T>(url: string, data?: unknown) {
    return this.request<T>('POST', url, { data });
  }

  put<T>(url: string, data?: unknown) {
    return this.request<T>('PUT', url, { data });
  }

  patch<T>(url: string, data?: unknown) {
    return this.request<T>('PATCH', url, { data });
  }

  delete<T>(url: string) {
    return this.request<T>('DELETE', url);
  }
}

export const apiClient = new ApiClient();
