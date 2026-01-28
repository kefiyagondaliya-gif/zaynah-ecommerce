import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsAuthReady(true);
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get('http://localhost:5000/api/users/auth', {
          headers: { Authorization: `Bearer ${token}` }
        });


        console.log(`Req ans ${res.data.success}`);


        if (res.data.success) {
          setUser(res.data.user);
        } else {
          // localStorage.removeItem('token');
        }
      } catch (error) {
        // console.error('Token invalid, clearing...', error);
        // localStorage.removeItem('token');
      } finally {
        setIsAuthReady(true);
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await axios.post('http://localhost:5000/api/users/login', {
        email,
        password
      });

      if (res.data.success) {
        const { token, data: userData } = res.data;
        localStorage.setItem('token', token);
        // setUser(userData);
        toast.success('Login successful!');

        // NEW: reload wishlist after login
        // window.dispatchEvent(new Event('wishlistUpdated'));

        return { success: true };
      } else {
        toast.error(res.data.message || 'Login failed');
        return { success: false };
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return { success: false };
    }
  };
  const handleLogin = async (email,password) => {
    const result = await login(email, password);

    if (result.success) {
      navigate("/wishlist", { replace: true });
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);

    toast.success("Logged out successfully");

    navigate("/login", { replace: true });
  };


  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          setUser(null);
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  const value = {
    user,
    isAuthReady,
    loading,
    login,
    logout,
    isLoggedIn: !!user,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
