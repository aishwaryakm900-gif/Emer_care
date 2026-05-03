import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

export const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const api = axios.create({
        baseURL: '/api'
    });

    // Request interceptor to add device ID instead of JWT
    api.interceptors.request.use(config => {
        let deviceId = localStorage.getItem('deviceId');
        if (!deviceId) {
            deviceId = 'node-' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
            localStorage.setItem('deviceId', deviceId);
        }
        config.headers['x-device-id'] = deviceId;
        return config;
    });

    useEffect(() => {
        const initUserSession = async () => {
            try {
                // This implicitly registers or fetches the user on the backend
                const res = await api.get('/users/me');
                setUser(res.data);
            } catch (error) {
                console.error("Network sync failed", error);
            }
            setLoading(false);
        };
        initUserSession();
    }, []);

    const updateProfile = async (profileData) => {
        const res = await api.put('/users/profile', profileData);
        setUser(res.data.user);
        return res.data.user;
    };

    const updateLocation = async (longitude, latitude) => {
        const res = await api.put('/users/location', { longitude, latitude });
        setUser(res.data.user);
    };

    const triggerSOS = async () => {
        const res = await api.post('/alerts');
        return res.data;
    };

    return (
        <AuthContext.Provider value={{ user, loading, updateProfile, updateLocation, triggerSOS }}>
            {children}
        </AuthContext.Provider>
    );
};
