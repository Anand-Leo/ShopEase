import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  // Restore previous login session
  const restoreSession = async () => {
    try {
      const savedToken = await AsyncStorage.getItem('token');
      const savedUser = await AsyncStorage.getItem('user');

      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.log('Session restoration failed:', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Save authentication details
  const saveSession = async (data) => {
    const userData = {
      id: data.userId,
      name: data.name,
      email: data.email,
    };

    await AsyncStorage.multiSet([
      ['token', data.token],
      ['user', JSON.stringify(userData)],
    ]);

    setToken(data.token);
    setUser(userData);
  };

  // Login
  const login = async (email, password) => {
    const response = await api.post('/auth/login', {
      email,
      password,
    });

    await saveSession(response.data);

    return response.data;
  };

  // Registration
  const register = async (name, email, password, phone) => {
    const response = await api.post('/auth/register', {
      name,
      email,
      password,
      phone,
    });

    await saveSession(response.data);

    return response.data;
  };

  // Forgot password
  const forgotPassword = async (email) => {
    const response = await api.post('/auth/forgot-password', {
      email,
    });

    return response.data;
  };

  // Reset password
  const resetPassword = async (resetToken, newPassword) => {
    const response = await api.post('/auth/reset-password', {
      token: resetToken,
      newPassword,
    });

    return response.data;
  };

  // Synchronize updated customer profile
  const updateUser = async (profile) => {
    if (!user || !profile) return;

    if (
      !user.email ||
      !profile.email ||
      user.email.toLowerCase() !== profile.email.toLowerCase()
    ) return;

    const updatedUser = {
      ...user,
      id: profile.id,
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
    };

    setUser(updatedUser);

    try {
      await AsyncStorage.setItem(
        'user',
        JSON.stringify(updatedUser)
      );
    } catch (error) {
      console.log('Profile cache update failed:', error.message);
    }
  };

  // Logout
  const logout = async () => {
    await AsyncStorage.multiRemove(['token', 'user']);

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token,
        login,
        register,
        logout,
        forgotPassword,
        resetPassword,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
};