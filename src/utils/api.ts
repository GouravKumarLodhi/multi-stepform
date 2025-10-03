import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { store } from '@/store';
import { clearAuth } from '@/store/slices/authSlice';
import { setNotification } from '@/store/slices/uiSlice';

// Axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: "http://192.168.29.28:9001", // ⚡ Correct backend URL
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptors
apiClient.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.accessToken;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (!error.response) {
      store.dispatch(setNotification({ type: 'error', title: 'Network Error', message: 'Check internet connection' }));
    }
    if (error.response?.status === 401) {
      store.dispatch(clearAuth());
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Retry logic
const retryRequest = async (
  requestFn: () => Promise<AxiosResponse>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<AxiosResponse> => {
  let lastError: AxiosError;
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await requestFn();
    } catch (err) {
      lastError = err as AxiosError;
      if (i === maxRetries) throw lastError;
      await new Promise((res) => setTimeout(res, delay * Math.pow(2, i)));
    }
  }
  throw lastError!;
};

// ApiClient class
export class ApiClient {
  private client: AxiosInstance;
  constructor() { this.client = apiClient; }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig) {
    const res = await retryRequest(() => this.client.post(url, data, config));
    return res.data as T;
  }

  async uploadDocument(file: File, isDocument: boolean = true) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('isDocument', isDocument.toString());

    const res = await retryRequest(() =>
      this.client.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    );

    return res.data; // backend must return { url: "..." }
  }
}

export const api = new ApiClient();
export { apiClient };
