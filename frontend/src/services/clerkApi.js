import { API_BASE_URL } from './api';

export const createApiClient = (getToken) => ({
    request: async (path, options = {}) => {
        const token = await getToken();
        const res = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...(options.headers || {}),
            },
        });
        return res.json();
    },
});