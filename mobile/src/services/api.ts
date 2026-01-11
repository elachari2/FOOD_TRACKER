import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Constants from 'expo-constants';

// Dynamic API URL Configuration
// Automatically detects the Metro bundler IP (your computer)
// Falls back to Android Emulator localhost if undefined
const debuggerHost = Constants.expoConfig?.hostUri;
const localhost = '10.0.2.2';
const envIp = debuggerHost?.split(':')[0] || localhost;
const API_URL = `http://${envIp}:3000/api`;

const api = axios.create({
    baseURL: API_URL,
    timeout: 10000, // 10 seconds timeout
});

// Response Interceptor for 401 Handling
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = await AsyncStorage.getItem('@FoodTracker:refreshToken');
                if (!refreshToken) throw new Error('No refresh token');

                const response = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
                const { token, refreshToken: newRefreshToken } = response.data;

                // Save new tokens
                await AsyncStorage.setItem('@FoodTracker:accessToken', token);
                await AsyncStorage.setItem('@FoodTracker:refreshToken', newRefreshToken);

                // Update default header
                api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                originalRequest.headers['Authorization'] = `Bearer ${token}`;

                return api(originalRequest);
            } catch (refreshError) {
                // If refresh fails, clear tokens and let the app handle logout
                await AsyncStorage.multiRemove([
                    '@FoodTracker:accessToken',
                    '@FoodTracker:refreshToken',
                    '@FoodTracker:user'
                ]);
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export const getDailyTracking = async (date: string, userId: number) => {
    const response = await api.get(`/tracking/daily/${date}`, {
        params: { userId },
    });
    return response.data;
};

export const getWeeklyTrends = async (userId: number) => {
    const response = await api.get(`/tracking/trends/${userId}`);
    return response.data;
};

export const logWater = async (date: string, userId: number, amount: number) => {
    const response = await api.post('/tracking/water', {
        date,
        userId,
        amount,
    });
    return response.data;
};

export const searchFoods = async (query: string) => {
    const response = await api.get('/foods', {
        params: { q: query },
    });
    return response.data;
};

export const createMeal = async (mealData: any) => {
    const response = await api.post('/meals', mealData);
    return response.data;
};

export const getFoodDetails = async (id: number | string, name?: string, isExternal?: boolean) => {
    const response = await api.get(`/foods/${id}`, {
        params: { name, isExternal }
    });
    return response.data;
};

export const getUserProfile = async (userId: number) => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
};

export const updateUserProfile = async (userId: number, profileData: any) => {
    const response = await api.put(`/users/${userId}`, profileData);
    return response.data;
};

export const getDailyMeals = async (date: string, userId: number) => {
    const response = await api.get(`/meals/${date}`, {
        params: { userId },
    });
    return response.data;
};

export const deleteMeal = async (mealId: number, userId: number) => {
    const response = await api.delete(`/meals/${mealId}`, {
        params: { userId },
    });
    return response.data;
};

export default api;
