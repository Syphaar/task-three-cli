import axios from 'axios';
import { config } from '../config/index.js';
import { loadCredentials, saveCredentials } from '../auth/credentials.js';
import { refreshAccessToken } from '../auth/oauth.js';
import chalk from 'chalk';

class APIClient {
  constructor() {
    this.axiosInstance = axios.create({
      baseURL: config.API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Version': '1',
      },
    });

    // Add interceptor to handle token refresh
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalConfig = error.config;

        // If 401 (Unauthorized), try to refresh token
        if (error.response?.status === 401 && !originalConfig._retry) {
          originalConfig._retry = true;

          try {
            const credentials = await loadCredentials();
            if (credentials.refresh_token) {
              const { access_token, refresh_token } =
                await refreshAccessToken(credentials.refresh_token);

              // Update credentials
              await saveCredentials({
                ...credentials,
                access_token,
                refresh_token,
              });

              // Retry original request with new token
              originalConfig.headers = {
                ...originalConfig.headers,
                Authorization: `Bearer ${access_token}`,
              };

              return this.axiosInstance(originalConfig);
            }
          } catch (refreshError) {
            // If refresh fails, user needs to login again
            throw new Error('Session expired. Please login again with: insighta login');
          }
        }

        return Promise.reject(error);
      }
    );
  }

  async request(config) {
    const credentials = await loadCredentials();

    if (credentials.access_token) {
      if (!config.headers) {
        config.headers = {};
      }
      config.headers.Authorization = `Bearer ${credentials.access_token}`;
    }

    try {
      const response = await this.axiosInstance.request(config);
      return response.data;
    } catch (error) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw error;
    }
  }

  async get(url, config) {
    return this.request({ ...config, method: 'GET', url });
  }

  async post(url, data, config) {
    return this.request({ ...config, method: 'POST', url, data });
  }

  async put(url, data, config) {
    return this.request({ ...config, method: 'PUT', url, data });
  }

  async delete(url, config) {
    return this.request({ ...config, method: 'DELETE', url });
  }
}

export const apiClient = new APIClient();
