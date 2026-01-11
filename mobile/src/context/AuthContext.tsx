import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAuthToken, logout as logoutService } from '../services/auth';

interface AuthContextData {
    user: any | null;
    token: string | null;
    refreshToken: string | null;
    isLoading: boolean;
    signIn: (userData: any, token: string, refreshToken: string) => Promise<void>;
    signOut: () => Promise<void>;
    updateUser: (userData: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<any | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [refreshToken, setRefreshToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadStorageData();
    }, []);

    const loadStorageData = async () => {
        try {
            const [storedUser, storedToken, storedRefresh] = await Promise.all([
                AsyncStorage.getItem('@FoodTracker:user'),
                AsyncStorage.getItem('@FoodTracker:accessToken'),
                AsyncStorage.getItem('@FoodTracker:refreshToken'),
            ]);

            if (storedUser && storedToken) {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                setToken(storedToken);
                setRefreshToken(storedRefresh);
                setAuthToken(storedToken);
            }
        } catch (error) {
            console.error('Failed to load auth data', error);
        } finally {
            setIsLoading(false);
        }
    };

    const signIn = async (userData: any, userToken: string, userRefreshToken: string) => {
        setIsLoading(true);
        try {
            setUser(userData);
            setToken(userToken);
            setRefreshToken(userRefreshToken);
            setAuthToken(userToken);

            await Promise.all([
                AsyncStorage.setItem('@FoodTracker:user', JSON.stringify(userData)),
                AsyncStorage.setItem('@FoodTracker:accessToken', userToken),
                AsyncStorage.setItem('@FoodTracker:refreshToken', userRefreshToken),
            ]);
        } catch (error) {
            console.error('Failed to sign in', error);
        } finally {
            setIsLoading(false);
        }
    };

    const signOut = async () => {
        setIsLoading(true);
        try {
            if (user?.id) {
                await logoutService(user.id);
            }
        } catch (error) {
            console.error('Failed to sign out from server', error);
        } finally {
            // Always clear local session
            setUser(null);
            setToken(null);
            setRefreshToken(null);
            setAuthToken(null);

            try {
                await AsyncStorage.multiRemove([
                    '@FoodTracker:user',
                    '@FoodTracker:accessToken',
                    '@FoodTracker:refreshToken',
                ]);
            } catch (e) {
                console.error('Failed to clear storage', e);
            }

            setIsLoading(false);
        }
    };

    const updateUser = async (userData: any) => {
        try {
            setUser(userData);
            await AsyncStorage.setItem('@FoodTracker:user', JSON.stringify(userData));
        } catch (error) {
            console.error('Failed to update user', error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, refreshToken, isLoading, signIn, signOut, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
