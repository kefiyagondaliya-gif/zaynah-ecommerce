// ========================
// CART UTILITIES WITH BACKEND SYNC
// src/utils/cartUtils.js
// ========================

import axios from 'axios';
import toast from 'react-hot-toast';

/**
 * Add product to cart (localStorage + backend)
 */
export const addToCart = async (cartItem) => {
  try {
    // 1. Add to localStorage (instant UI update)
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    // Check if item already exists
    const existingIndex = cart.findIndex(
      item => item.variantId === cartItem.variantId
    );

    if (existingIndex > -1) {
      // Update quantity
      cart[existingIndex].quantity += cartItem.quantity;
    } else {
      // Add new item
      cart.push(cartItem);
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    
    // 2. Trigger event (navbar updates)
    window.dispatchEvent(new Event('cartUpdated'));

    // 3. Save to backend (if logged in)
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await axios.post(
          'http://localhost:5000/api/cart/sync',
          { items: cart },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        console.log('✅ Cart synced to backend');
      } catch (error) {
        console.error('Failed to sync cart to backend:', error);
        // Don't show error to user - localStorage still works
      }
    }

    return true;
  } catch (error) {
    console.error('Add to cart error:', error);
    return false;
  }
};

/**
 * Remove item from cart
 */
export const removeFromCart = async (variantId) => {
  try {
    // 1. Remove from localStorage
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const updated = cart.filter(item => item.variantId !== variantId);
    
    localStorage.setItem('cart', JSON.stringify(updated));
    
    // 2. Trigger event
    window.dispatchEvent(new Event('cartUpdated'));

    // 3. Sync to backend (if logged in)
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await axios.post(
          'http://localhost:5000/api/cart/sync',
          { items: updated },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        console.log('✅ Cart synced to backend after removal');
      } catch (error) {
        console.error('Failed to sync cart:', error);
      }
    }

    return true;
  } catch (error) {
    console.error('Remove from cart error:', error);
    return false;
  }
};

/**
 * Update item quantity
 */
export const updateCartQuantity = async (variantId, quantity) => {
  try {
    // 1. Update in localStorage
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const itemIndex = cart.findIndex(item => item.variantId === variantId);

    if (itemIndex === -1) {
      return false;
    }

    if (quantity <= 0) {
      // Remove item
      return await removeFromCart(variantId);
    }

    cart[itemIndex].quantity = quantity;
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // 2. Trigger event
    window.dispatchEvent(new Event('cartUpdated'));

    // 3. Sync to backend (if logged in)
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await axios.post(
          'http://localhost:5000/api/cart/sync',
          { items: cart },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        console.log('✅ Cart quantity synced to backend');
      } catch (error) {
        console.error('Failed to sync cart:', error);
      }
    }

    return true;
  } catch (error) {
    console.error('Update quantity error:', error);
    return false;
  }
};

/**
 * Clear entire cart
 */
export const clearCart = async () => {
  try {
    // 1. Clear localStorage
    localStorage.setItem('cart', JSON.stringify([]));
    
    // 2. Trigger event
    window.dispatchEvent(new Event('cartUpdated'));

    // 3. Clear backend (if logged in)
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await axios.delete(
          'http://localhost:5000/api/cart/clear',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        console.log('✅ Cart cleared from backend');
      } catch (error) {
        console.error('Failed to clear backend cart:', error);
      }
    }

    return true;
  } catch (error) {
    console.error('Clear cart error:', error);
    return false;
  }
};

/**
 * Get cart from localStorage
 */
export const getCart = () => {
  try {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  } catch {
    return [];
  }
};

/**
 * Get cart count
 */
export const getCartCount = () => {
  try {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  } catch {
    return 0;
  }
};

/**
 * Sync cart from backend to localStorage (call on login)
 */
export const syncCartFromBackend = async (token) => {
  try {
    const response = await axios.get(
      'http://localhost:5000/api/cart',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (response.data.success) {
      const backendCart = response.data.data || [];
      localStorage.setItem('cart', JSON.stringify(backendCart));
      window.dispatchEvent(new Event('cartUpdated'));
      console.log('✅ Cart synced from backend:', backendCart);
      return backendCart;
    }

    return [];
  } catch (error) {
    console.error('Failed to sync cart from backend:', error);
    return [];
  }
};

/**
 * Save cart to backend (call before logout)
 */
export const saveCartToBackend = async (token) => {
  try {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    if (cart.length === 0) {
      console.log('Cart is empty, nothing to save');
      return true;
    }

    const response = await axios.post(
      'http://localhost:5000/api/cart/sync',
      { items: cart },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (response.data.success) {
      console.log('✅ Cart saved to backend before logout');
      return true;
    }

    return false;
  } catch (error) {
    console.error('Failed to save cart to backend:', error);
    return false;
  }
};