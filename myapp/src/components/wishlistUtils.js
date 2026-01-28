// src/utils/wishlistUtils.js
import axios from 'axios';
import toast from 'react-hot-toast';

/**
 * Add or remove product from wishlist
 * Works for both guests (localStorage) and logged-in users (backend + localStorage)
 */
export const toggleWishlist = async (productId) => {
  try {
    const token = localStorage.getItem('token');  // ⭐ CHANGED from 'userToken' to 'token'
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const isInWishlist = wishlist.includes(productId);

    if (token) {
      // LOGGED IN: Update backend
      try {
        const response = await axios.post(
          'http://localhost:5000/api/wishlist/toggle',
          { productId },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.data.success) {
          // Update localStorage to match backend
          if (isInWishlist) {
            const updated = wishlist.filter(id => id !== productId);
            localStorage.setItem('wishlist', JSON.stringify(updated));
            toast.success('Removed from wishlist');
          } else {
            wishlist.push(productId);
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
            toast.success('Added to wishlist!');  // ⭐ Changed message for logged-in users
          }

          // Trigger update event
          window.dispatchEvent(new Event('wishlistUpdated'));

          return !isInWishlist; // Return true if added, false if removed
        }
      } catch (error) {
        console.error('Backend wishlist toggle failed:', error);
        toast.error('Failed to update wishlist');
        return isInWishlist;
      }
    } else {
      // GUEST: Update localStorage only
      if (isInWishlist) {
        const updated = wishlist.filter(id => id !== productId);
        localStorage.setItem('wishlist', JSON.stringify(updated));
        toast.success('Removed from wishlist');
        
        // Trigger update event
        window.dispatchEvent(new Event('wishlistUpdated'));
        
        return false;
      } else {
        wishlist.push(productId);
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        toast.success('Added to wishlist! Login to save permanently.');  // ⭐ Message for guests
        
        // Trigger update event
        window.dispatchEvent(new Event('wishlistUpdated'));
        
        return true;
      }
    }
  } catch (error) {
    console.error('Wishlist toggle error:', error);
    toast.error('Failed to update wishlist');
    return false;
  }
};

/**
 * Check if product is in wishlist
 */
export const isInWishlist = (productId) => {
  const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
  return wishlist.includes(productId);
};

/**
 * Get wishlist count
 */
export const getWishlistCount = () => {
  const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
  return wishlist.length;
};

/**
 * Get all wishlist product IDs
 */
export const getWishlistIds = () => {
  return JSON.parse(localStorage.getItem('wishlist') || '[]');
};

/**
 * Clear entire wishlist
 */
export const clearWishlist = async () => {
  try {
    const token = localStorage.getItem('token');  // ⭐ CHANGED from 'userToken' to 'token'

    if (token) {
      // LOGGED IN: Clear from backend
      const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      
      for (const productId of wishlist) {
        await axios.post(
          'http://localhost:5000/api/wishlist/toggle',
          { productId },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
      }
    }

    // Clear localStorage
    localStorage.setItem('wishlist', JSON.stringify([]));
    
    // Trigger update event
    window.dispatchEvent(new Event('wishlistUpdated'));
    
    toast.success('Wishlist cleared');
    return true;
  } catch (error) {
    console.error('Clear wishlist error:', error);
    toast.error('Failed to clear wishlist');
    return false;
  }
};

/**
 * Sync localStorage wishlist to backend (call after login)
 */
export const syncWishlistToBackend = async (token) => {
  try {
    const localWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    
    if (localWishlist.length === 0) return;

    // Add each item to backend
    for (const productId of localWishlist) {
      try {
        await axios.post(
          'http://localhost:5000/api/wishlist/toggle',
          { productId },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
      } catch (err) {
        console.error('Failed to sync item:', productId);
      }
    }

    toast.success('Wishlist synced!');
    
    // Trigger update event
    window.dispatchEvent(new Event('wishlistUpdated'));
    
  } catch (error) {
    console.error('Wishlist sync failed:', error);
  }
};