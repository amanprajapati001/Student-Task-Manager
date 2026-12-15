import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, getStoredToken, setStoredToken, clearStoredToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await authAPI.getMe();
      setUser(data.user);
    } catch {
      clearStoredToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const register = async (formData) => {
    const { data } = await authAPI.register(formData);
    setStoredToken(data.token, true);
    setUser(data.user);
    return data;
  };

  const login = async (formData) => {
    const { data } = await authAPI.login(formData);
    setStoredToken(data.token, Boolean(formData.rememberMe));
    setUser(data.user);
    return data;
  };

  const loginAsDemo = async () => {
    const { data } = await authAPI.demoLogin();
    setStoredToken(data.token, true);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    clearStoredToken();
    setUser(null);
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        loginAsDemo,
        logout,
        updateUserState,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
