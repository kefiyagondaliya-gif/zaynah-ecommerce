import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingCart,
  Trash2,
  Star,
  ArrowRight,
  Package,
  LogIn
} from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const WishlistPage = () => {
  const navigate = useNavigate();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    checkLoginStatus();
    loadWishlist();
  }, []);

  // Check if user is logged in
  const checkLoginStatus = () => {
    const token = localStorage.getItem('userToken');
    setIsLoggedIn(!!token);
  };

  // Load wishlist (backend for logged-in, localStorage for guests)
  const loadWishlist = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('userToken');

      if (token) {
        // LOGGED IN: Fetch from backend
        await loadFromBackend(token);
      } else {
        // GUEST: Load from localStorage
        await loadFromLocalStorage();
      }
    } catch (error) {
      console.error('Wishlist load failed', error);
      toast.error('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  // Load wishlist from backend (logged-in users)
  const loadFromBackend = async (token) => {
    try {
      const res = await axios.get('http://localhost:5000/api/wishlist', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.data.success) {
        setWishlistItems(res.data.data || []);
        
        // Sync to localStorage for offline access
        const productIds = res.data.data.map(p => p._id);
        localStorage.setItem('wishlist', JSON.stringify(productIds));
        
        // Update navbar count
        window.dispatchEvent(new Event('wishlistUpdated'));
      }
    } catch (error) {
      console.error('Backend wishlist load failed', error);
      // Fallback to localStorage
      await loadFromLocalStorage();
    }
  };

  // Load wishlist from localStorage (guest users)
  const loadFromLocalStorage = async () => {
    try {
      const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      
      if (wishlist.length === 0) {
        setWishlistItems([]);
        return;
      }

      // Fetch full product details for each ID
      const productPromises = wishlist.map(productId =>
        axios.get(`http://localhost:5000/api/product/${productId}`)
          .catch(err => null)
      );

      const responses = await Promise.all(productPromises);
      const products = responses
        .filter(res => res && res.data.success)
        .map(res => res.data.data);

      setWishlistItems(products);
      
      // Update navbar count
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch (error) {
      console.error('localStorage wishlist load failed', error);
      setWishlistItems([]);
    }
  };

  // Remove from wishlist
  const removeFromWishlist = async (productId) => {
    try {
      const token = localStorage.getItem('userToken');

      if (token) {
        // LOGGED IN: Remove from backend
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

      // Remove from localStorage (for both logged-in and guest)
      const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      const updated = wishlist.filter(id => id !== productId);
      localStorage.setItem('wishlist', JSON.stringify(updated));

      // Update UI
      setWishlistItems(prev => prev.filter(item => item._id !== productId));

      // Update navbar count
      window.dispatchEvent(new Event('wishlistUpdated'));

      toast.success('Removed from wishlist');
    } catch (error) {
      console.error('Remove wishlist error', error);
      toast.error('Failed to remove item');
    }
  };

  // Move to cart
  const moveToCart = (product) => {
    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');

      const existingItem = cart.find(item => item.productId === product._id);

      if (existingItem) {
        toast.error('Product already in cart');
        return;
      }

      const cartItem = {
        productId: product._id,
        productName: product.productName,
        price: product.finalPrice || product.price,
        image: product.images?.[0] || '',
        quantity: 1,
        stock: product.stock || 0,
        variant: null,
        slug: product.slug
      };

      cart.push(cartItem);
      localStorage.setItem('cart', JSON.stringify(cart));

      // Remove from wishlist
      removeFromWishlist(product._id);

      // Update cart count
      window.dispatchEvent(new Event('cartUpdated'));

      toast.success('Moved to cart!');
    } catch (error) {
      console.error('Move to cart error:', error);
      toast.error('Failed to move to cart');
    }
  };

  // Clear entire wishlist
  const clearWishlist = async () => {
    if (!window.confirm('Are you sure you want to clear your wishlist?')) return;

    try {
      const token = localStorage.getItem('userToken');

      if (token) {
        // LOGGED IN: Clear from backend
        for (const item of wishlistItems) {
          await axios.post(
            'http://localhost:5000/api/wishlist/toggle',
            { productId: item._id },
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );
        }
      }

      // Clear localStorage (for both logged-in and guest)
      localStorage.setItem('wishlist', JSON.stringify([]));
      setWishlistItems([]);

      // Update navbar count
      window.dispatchEvent(new Event('wishlistUpdated'));

      toast.success('Wishlist cleared');
    } catch (error) {
      console.error('Clear wishlist error', error);
      toast.error('Failed to clear wishlist');
    }
  };

  // Sync localStorage to backend after login
  const syncToBackend = async () => {
    try {
      const token = localStorage.getItem('userToken');
      const localWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');

      if (!token || localWishlist.length === 0) return;

      // Add each item to backend
      for (const productId of localWishlist) {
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

      toast.success('Wishlist synced!');
      loadWishlist(); // Reload from backend
    } catch (error) {
      console.error('Sync failed', error);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-50 py-12">
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto px-6">
        {/* Login Suggestion Banner (for guests only) */}
        {/* {!isLoggedIn && wishlistItems.length > 0 && (
          <div className="mb-6 bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <LogIn size={32} />
                <div>
                  <h3 className="font-bold text-lg">Save Your Wishlist Forever!</h3>
                  <p className="text-purple-100 text-sm">
                    Login to sync your wishlist across all devices
                  </p>
                </div>
              </div>
              <Link
                to="/login"
                className="bg-white text-purple-600 px-6 py-3 rounded-xl font-bold hover:bg-purple-50 transition-colors"
              >
                Login Now
              </Link>
            </div>
          </div>
        )} */}

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Heart className="text-purple-600" size={40} />
              My Wishlist
            </h1>
            <p className="text-gray-600">
              {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved for later
              {!isLoggedIn && ' (stored locally)'}
            </p>
          </div>

          {wishlistItems.length > 0 && (
            <button
              onClick={clearWishlist}
              className="px-6 py-3 border-2 border-red-500 text-red-600 font-semibold rounded-xl hover:bg-red-50 transition-colors"
            >
              Clear Wishlist
            </button>
          )}
        </div>

        {/* Empty State */}
        {wishlistItems.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="w-32 h-32 mx-auto bg-purple-100 rounded-full flex items-center justify-center mb-6">
              <Heart className="text-purple-600" size={64} />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Your Wishlist is Empty
            </h2>
            <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
              Save items you love to your wishlist and shop them later!
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-800 text-white px-8 py-4 rounded-xl font-bold hover:shadow-xl transition-all"
            >
              Start Shopping
              <ArrowRight size={20} />
            </Link>
          </div>
        ) : (
          <>
            {/* Wishlist Items Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlistItems.map((product) => (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all group"
                >
                  {/* Product Image */}
                  <Link to={`/products/${product.slug}`} className="block relative">
                    <div className="aspect-square overflow-hidden bg-gray-100">
                      <img
                        src={
                          product.images?.length
                            ? `http://localhost:5000/${product.images[0]}`
                            : 'https://via.placeholder.com/400x400?text=No+Image'
                        }
                        alt={product.productName}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>

                    {/* Discount Badge */}
                    {product.discount > 0 && (
                      <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                        {product.discount}% OFF
                      </div>
                    )}

                    {/* Stock Badge */}
                    {product.stock === 0 && (
                      <div className="absolute top-4 left-4 bg-gray-900 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                        Out of Stock
                      </div>
                    )}
                  </Link>

                  {/* Product Info */}
                  <div className="p-6">
                    {/* Category & Brand */}
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                      {product.category?.categoryName && (
                        <span className="bg-purple-100 text-purple-600 px-2 py-1 rounded-full font-semibold">
                          {product.category.categoryName}
                        </span>
                      )}
                      {product.brand?.brandName && (
                        <span className="text-gray-600">• {product.brand.brandName}</span>
                      )}
                    </div>

                    {/* Product Name */}
                    <Link to={`/products/${product.slug}`} className="block">
                      <h3 className="font-bold text-gray-900 text-lg mb-2 line-clamp-2 hover:text-purple-600 transition-colors">
                        {product.productName}
                      </h3>
                    </Link>

                    {/* Description */}
                    {product.description && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {product.description}
                      </p>
                    )}

                    {/* Price */}
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl font-bold text-purple-600">
                        {formatPrice(product.finalPrice || product.price)}
                      </span>
                      {product.discount > 0 && (
                        <span className="text-sm text-gray-400 line-through">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </div>

                    {/* Rating */}
                    <div className="flex items-center gap-1 text-yellow-500 mb-4">
                      <Star size={16} fill="currentColor" />
                      <Star size={16} fill="currentColor" />
                      <Star size={16} fill="currentColor" />
                      <Star size={16} fill="currentColor" />
                      <Star size={16} className="text-gray-300" />
                      <span className="text-gray-600 text-sm ml-1">(4.0)</span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => moveToCart(product)}
                        disabled={product.stock === 0}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${
                          product.stock === 0
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-600 to-purple-800 text-white hover:shadow-lg'
                        }`}
                      >
                        <ShoppingCart size={18} />
                        {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                      </button>

                      <button
                        onClick={() => removeFromWishlist(product._id)}
                        className="px-4 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Continue Shopping */}
            <div className="mt-12 text-center">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-white text-purple-600 px-8 py-4 rounded-xl font-bold border-2 border-purple-600 hover:bg-purple-50 transition-all"
              >
                <Package size={20} />
                Continue Shopping
              </Link>
            </div>
          </>
        )}

        {/* Wishlist Benefits */}
        <div className="mt-12 bg-gradient-to-r from-purple-600 to-purple-800 rounded-2xl p-8 text-white">
          <h3 className="text-2xl font-bold mb-6 text-center">Why Save to Wishlist?</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart size={32} />
              </div>
              <h4 className="font-bold mb-2">Save Your Favorites</h4>
              <p className="text-white/90 text-sm">
                Keep track of items you love and shop them later
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package size={32} />
              </div>
              <h4 className="font-bold mb-2">Quick Access</h4>
              <p className="text-white/90 text-sm">
                Easily move items to cart when you're ready to buy
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star size={32} />
              </div>
              <h4 className="font-bold mb-2">Never Lose Track</h4>
              <p className="text-white/90 text-sm">
                {isLoggedIn 
                  ? 'Your wishlist is synced across all devices'
                  : 'Login to sync your wishlist across devices'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WishlistPage;