import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_STORAGE_KEY = 'talentgrid_token';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const STATUS_ERROR_MESSAGES = {
  400: 'Please check your details and try again.',
  401: 'Invalid email or password.',
  403: "You don't have permission to perform this action.",
  409: 'An account with this email already exists.',
  500: 'Something went wrong on our end. Please try again in a moment.',
};

export function extractFieldErrors(error) {
  const details = error?.response?.data?.details;
  if (!Array.isArray(details)) return {};
  return details.reduce((acc, item) => {
    if (item?.field && item?.message && !acc[item.field]) {
      acc[item.field] = item.message;
    }
    return acc;
  }, {});
}

export function extractErrorMessage(
  error,
  fallback = 'Something went wrong on our end. Please try again in a moment.'
) {
  if (import.meta.env.DEV) {
    console.error('[TalentGrid API Error]', {
      status: error?.response?.status,
      url: error?.config?.url,
      message: error?.message,
    });
  }

  if (!error?.response) {
    return 'Unable to connect. Please check your connection and try again.';
  }

  const { status, data } = error.response;

  if (status >= 500) {
    return STATUS_ERROR_MESSAGES[500];
  }

  if (status === 400) {
    if (Array.isArray(data?.details) && data.details.length > 0) {
      return `Please check your details and try again. (${data.details
        .map((d) => d.message)
        .join(' • ')})`;
    }
    return STATUS_ERROR_MESSAGES[400];
  }

  if (status === 401) {
    return STATUS_ERROR_MESSAGES[401];
  }

  if (status === 403) {
    return STATUS_ERROR_MESSAGES[403];
  }

  if (status === 409) {
    if (data?.message && /application/i.test(data.message)) {
      return data.message;
    }
    return STATUS_ERROR_MESSAGES[409];
  }

  return data?.message || fallback;
}

export { TOKEN_STORAGE_KEY };
export default api;
