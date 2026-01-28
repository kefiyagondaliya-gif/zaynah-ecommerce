import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();

    // Listen for admin auth changes
    const handleAuthChange = () => {
      checkAuth();
    };

    window.addEventListener('adminAuthChanged', handleAuthChange);
    
    return () => {
      window.removeEventListener('adminAuthChanged', handleAuthChange);
    };
  }, []);

  const checkAuth = async () => {
    // try {

        setIsAuthenticated(true);
         setLoading(false);
    //   const token = localStorage.getItem('adminToken');
      
    //   if (!token) {
    //     setIsAuthenticated(false);
    //     setLoading(false);
    //     return;
    //   }

    //   // Verify token with backend
    //   const response = await axios.get('http://localhost:5000/api/admin/verify', {
    //     headers: {
    //       Authorization: `Bearer ${token}`
    //     }
    //   });

    //   if (response.data.success) {
    //     setIsAuthenticated(true);
    //   } else {
    //     // Token invalid
    //     localStorage.removeItem('adminToken');
    //     localStorage.removeItem('adminUser');
    //     setIsAuthenticated(false);
    //   }
    // } catch (error) {
    //   console.error('Auth check failed:', error);
      
    //   // If 401 or 403, clear auth
    //   if (error.response?.status === 401 || error.response?.status === 403) {
    //     localStorage.removeItem('adminToken');
    //     localStorage.removeItem('adminUser');
    //   }
      
    //   setIsAuthenticated(false);
    // } finally {
    //   setLoading(false);
    // }
  };

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, redirect to admin login
  if (!isAuthenticated) {
    return <Navigate to="/admin-login" replace />;
  }

  // If authenticated, render children
  return children;
};

export default ProtectedRoute;