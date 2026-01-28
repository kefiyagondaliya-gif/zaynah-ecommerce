// ========================
// LOGOUT UTILITY FUNCTION
// ========================

// Create this file: src/utils/authUtils.js

import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

/**
 * Complete logout function
 * Clears user data, cart, and wishlist
 */
export const handleLogout = (navigate) => {
  // ⭐ STEP 1: Clear all user data
  localStorage.removeItem('userToken');
  localStorage.removeItem('user');
  
  // ⭐ STEP 2: Clear cart
  localStorage.removeItem('cart');
  
  // ⭐ STEP 3: Clear wishlist
  localStorage.removeItem('wishlist');
  
  // ⭐ STEP 4: Trigger update events (navbar will update counts to 0)
  window.dispatchEvent(new Event('authChanged'));
  window.dispatchEvent(new Event('cartUpdated'));
  window.dispatchEvent(new Event('wishlistUpdated'));
  
  // ⭐ STEP 5: Show success message
  toast.success('Logged out successfully');
  
  // ⭐ STEP 6: Redirect to home
  if (navigate) {
    navigate('/', { replace: true });
  }
};

/**
 * Check if user is logged in
 */
export const isLoggedIn = () => {
  return !!localStorage.getItem('userToken');
};

/**
 * Get current user
 */
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

/**
 * Get user's first name
 */
export const getUserFirstName = () => {
  const user = getCurrentUser();
  if (!user || !user.name) return 'User';
  
  return user.name.split(' ')[0];
};