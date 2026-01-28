import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Package,
  MapPin,
  Settings,
  UserCircle,
  TrendingUp,
  Tag,
  Sparkles,
  Zap
} from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // State management
  const [isScrolled, setIsScrolled] = useState(false);
  const [categories, setCategories] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProductsDropdownOpen, setIsProductsDropdownOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  // Refs for click outside detection
  const productsDropdownRef = useRef(null);
  const categoryDropdownRef = useRef(null);
  const userDropdownRef = useRef(null);
  const searchRef = useRef(null);

  // Check authentication status on mount
  useEffect(() => {
    checkAuthStatus();
    fetchCategories();
    updateCartCount();
    updateWishlistCount();

    // Listen for cart updates
    window.addEventListener('cartUpdated', updateCartCount);
    window.addEventListener('wishlistUpdated', updateWishlistCount);
    window.addEventListener('authChanged', () => {
      checkAuthStatus();
      updateWishlistCount();
    });

    return () => {
      window.removeEventListener('cartUpdated', updateCartCount);
      window.removeEventListener('wishlistUpdated', updateWishlistCount);
      window.removeEventListener('authChanged', checkAuthStatus);
    };
  }, []);

  // Handle scroll for sticky navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (productsDropdownRef.current && !productsDropdownRef.current.contains(event.target)) {
        setIsProductsDropdownOpen(false);
      }
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target)) {
        setIsCategoryDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Fetch categories from backend
  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/category');
      if (response.data.success) {
        // Filter only active categories
        const activeCategories = response.data.data.filter(cat => cat.status === 'active');
        setCategories(activeCategories);
      }
    } catch (error) {
      console.error('Failed to load categories', error);
    }
  };

  // Check authentication status with backend
  const checkAuthStatus = async () => {
    const token = localStorage.getItem("token");
    let storedUser = localStorage.getItem("user");

    // Safe parsing
    let parsedUser = null;
    try {
      parsedUser = typeof storedUser === "string" ? JSON.parse(storedUser) : storedUser;
      if (typeof parsedUser === "string") {
        parsedUser = JSON.parse(parsedUser);
      }
    } catch (e) {
      parsedUser = null;
    }

    // Instant UI update
    if (token && parsedUser?._id) {
      setIsLoggedIn(true);
      setUser(parsedUser);
    } else {
      handleAuthError();
      return;
    }

    // Optional background validation
    try {
      const response = await axios.get("http://localhost:5000/api/users/get", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data?.success && response.data?.data?._id) {
        setIsLoggedIn(true);
        setUser(response.data.data);
        localStorage.setItem("user", JSON.stringify(response.data.data));
      }
    } catch (error) {
      console.warn("Auth validation failed, using local auth");
    }
  };

  const handleAuthError = () => {
    localStorage.removeItem("token");
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
  };

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(count);
  };

  const updateWishlistCount = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (token) {
        try {
          const response = await axios.get('http://localhost:5000/api/wishlist', {
            headers: { Authorization: `Bearer ${token}` }
          });

          if (response.data.success) {
            const count = response.data.data?.length || 0;
            setWishlistCount(count);
            const productIds = response.data.data.map(p => p._id);
            localStorage.setItem('wishlist', JSON.stringify(productIds));
            return;
          }
        } catch (error) {
          console.error('Failed to fetch wishlist from backend:', error);
        }
      }
      
      const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      setWishlistCount(wishlist.length);
    } catch (error) {
      console.error('Failed to update wishlist count:', error);
      setWishlistCount(0);
    }
  };

  const handleLogout = async () => {
    toast((t) => (
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-800">Do you really want to log out?</span>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                const token = localStorage.getItem("token");
                if (token) {
                  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
                  if (cart.length > 0) {
                    try {
                      await axios.post('http://localhost:5000/api/cart/sync', { items: cart }, {
                        headers: { Authorization: `Bearer ${token}` }
                      });
                    } catch (error) {
                      console.error('Failed to save cart:', error);
                    }
                  }
                }

                localStorage.removeItem("token");
                localStorage.removeItem("user");
                localStorage.removeItem("userId");
                localStorage.removeItem("cart");
                localStorage.removeItem("wishlist");

                setIsLoggedIn(false);
                setUser(null);
                setCartCount(0);
                setWishlistCount(0);

                window.dispatchEvent(new Event('authChanged'));
                window.dispatchEvent(new Event('cartUpdated'));
                window.dispatchEvent(new Event('wishlistUpdated'));

                toast.success("Logged out successfully");
                navigate("/");
              } catch (error) {
                console.error('Logout error:', error);
                toast.error('Logout failed');
              }
            }}
            className="rounded-md bg-red-500 px-3 py-1 text-xs font-medium text-white hover:bg-red-600 transition"
          >
            Yes
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="rounded-md bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    ), { duration: 6000 });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${searchQuery}`);
      setIsSearchOpen(false);
      setSearchQuery('');
      setIsMobileMenuOpen(false);
    }
  };

  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  const getFirstName = () => {
    if (!user?.firstName) return 'User';
    return user.firstName.split(' ')[0];
  };

  // Handle product dropdown navigation
  const handleProductFilter = (filter) => {
    setIsProductsDropdownOpen(false);
    navigate(`/products?filter=${filter}`);
  };

  return (
    <>
      <Toaster position="top-right" />

      {/* Main Navbar */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? 'bg-white shadow-lg py-3' : 'bg-white/95 backdrop-blur-md py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between">
            {/* LEFT: Logo & Brand */}
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2 sm:gap-3 group">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg flex items-center justify-center transform group-hover:scale-110 transition-transform">
                  <ShoppingCart className="text-white" size={20} />
                </div>
                <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                  Zaynah
                </span>
              </Link>
            </div>

            {/* CENTER: Main Nav Links (Desktop) */}
            <div className="hidden lg:flex items-center gap-8">
              <Link
                to="/"
                className={`font-semibold transition-colors ${
                  isActiveRoute('/') ? 'text-purple-600' : 'text-gray-700 hover:text-purple-600'
                }`}
              >
                Home
              </Link>

              {/* Products Dropdown */}
              <div className="relative" ref={productsDropdownRef}>
                <button
                  onClick={() => setIsProductsDropdownOpen(!isProductsDropdownOpen)}
                  className={`flex items-center gap-1 font-semibold transition-colors ${
                    isActiveRoute('/products') ? 'text-purple-600' : 'text-gray-700 hover:text-purple-600'
                  }`}
                >
                  Products
                  <ChevronDown size={18} className={`transition-transform ${isProductsDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isProductsDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 animate-fadeIn">
                    <button
                      onClick={() => { setIsProductsDropdownOpen(false); navigate('/products'); }}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-purple-50 transition-colors text-left"
                    >
                      <Package size={18} className="text-purple-600" />
                      <span className="font-medium text-gray-700">All Products</span>
                    </button>
                    <button
                      onClick={() => handleProductFilter('best-sellers')}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-purple-50 transition-colors text-left"
                    >
                      <TrendingUp size={18} className="text-purple-600" />
                      <span className="font-medium text-gray-700">Best Sellers</span>
                    </button>
                    <button
                      onClick={() => handleProductFilter('new')}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-purple-50 transition-colors text-left"
                    >
                      <Sparkles size={18} className="text-purple-600" />
                      <span className="font-medium text-gray-700">New Releases</span>
                    </button>
                    <button
                      onClick={() => handleProductFilter('trending')}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-purple-50 transition-colors text-left"
                    >
                      <Zap size={18} className="text-purple-600" />
                      <span className="font-medium text-gray-700">Trending</span>
                    </button>
                    <button
                      onClick={() => handleProductFilter('deals')}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-purple-50 transition-colors border-t border-gray-100 mt-2 text-left"
                    >
                      <Tag size={18} className="text-red-600" />
                      <span className="font-medium text-red-600">Offers & Deals</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Shop by Category Mega Dropdown */}
              <div className="relative" ref={categoryDropdownRef}>
                <button
                  onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                  className="flex items-center gap-1 font-semibold text-gray-700 hover:text-purple-600 transition-colors"
                >
                  Shop by Category
                  <ChevronDown size={18} className={`transition-transform ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isCategoryDropdownOpen && categories.length > 0 && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[700px] bg-white rounded-2xl shadow-2xl border border-gray-100 p-8 animate-fadeIn max-h-[500px] overflow-y-auto">
                    <div className="grid grid-cols-4 gap-4">
                      {categories.map((category) => (
                        <Link
                          key={category._id}
                          to={`/products?category=${category.slug || category._id}`}
                          onClick={() => setIsCategoryDropdownOpen(false)}
                          className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 hover:shadow-lg transition-all duration-300"
                        >
                          <div className="aspect-square overflow-hidden bg-white">
                            {category.image ? (
                              <img
                                src={`http://localhost:5000/${category.image}`}
                                alt={category.categoryName}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100">
                                <span className="text-5xl opacity-50">{category.icon || '📦'}</span>
                              </div>
                            )}
                          </div>
                          
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                            <h3 className="font-bold text-white text-sm text-center group-hover:scale-105 transition-transform">
                              {category.categoryName}
                            </h3>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/about"
                className={`font-semibold transition-colors ${
                  isActiveRoute('/about') ? 'text-purple-600' : 'text-gray-700 hover:text-purple-600'
                }`}
              >
                About Us
              </Link>

              <Link
                to="/contact"
                className={`font-semibold transition-colors ${
                  isActiveRoute('/contact') ? 'text-purple-600' : 'text-gray-700 hover:text-purple-600'
                }`}
              >
                Contact
              </Link>
            </div>

            {/* RIGHT: User Greeting, Wishlist, Cart, User */}
            <div className="flex items-center gap-2 sm:gap-4">
              {isLoggedIn && user && (
                <div className="hidden xl:flex items-center gap-2 max-w-[160px]">
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-purple-800 text-white font-bold text-sm">
                    {getFirstName().charAt(0).toUpperCase()}
                  </div>
                  <p className="text-sm font-semibold text-gray-700 truncate hover:text-purple-600 transition-colors">
                    Hi, {getFirstName()}
                  </p>
                </div>
              )}

              <Link to="/wishlist" className="relative p-2 hover:bg-purple-50 rounded-lg transition-colors">
                <Heart className="text-gray-700" size={20} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link to="/cart" className="relative p-2 hover:bg-purple-50 rounded-lg transition-colors">
                <ShoppingCart className="text-gray-700" size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-purple-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              <div className="relative hidden lg:block" ref={userDropdownRef}>
                <button
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-2 p-2 hover:bg-purple-50 rounded-lg transition-colors"
                >
                  <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                    <User className="text-white" size={18} />
                  </div>
                  <ChevronDown size={18} className={`text-gray-700 transition-transform ${isUserDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isUserDropdownOpen && (
                  <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 py-2 animate-fadeIn">
                    {!isLoggedIn ? (
                      <>
                        <Link to="/login" onClick={() => setIsUserDropdownOpen(false)} className="block px-4 py-3 hover:bg-purple-50 transition-colors font-medium text-gray-700">
                          Login
                        </Link>
                        <Link to="/register" onClick={() => setIsUserDropdownOpen(false)} className="block px-4 py-3 hover:bg-purple-50 transition-colors font-medium text-gray-700 border-t border-gray-100">
                          Register
                        </Link>
                      </>
                    ) : (
                      <>
                        <div className="px-4 py-3 border-b border-gray-100 bg-purple-50">
                          <p className="font-bold text-gray-900 text-lg">{getFirstName()} 👋</p>
                          <p className="text-sm text-gray-600 truncate">{user?.email}</p>
                        </div>

                        <Link to="/profile" onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 hover:bg-purple-50 transition-colors">
                          <UserCircle size={18} className="text-purple-600" />
                          <span className="font-medium text-gray-700">Your Account</span>
                        </Link>

                        <Link to="/orders" onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 hover:bg-purple-50 transition-colors">
                          <Package size={18} className="text-purple-600" />
                          <span className="font-medium text-gray-700">My Orders</span>
                        </Link>

                        <Link to="/wishlist" onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 hover:bg-purple-50 transition-colors">
                          <Heart size={18} className="text-purple-600" />
                          <span className="font-medium text-gray-700">My Wishlist</span>
                        </Link>

                        <Link to="/addresses" onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 hover:bg-purple-50 transition-colors">
                          <MapPin size={18} className="text-purple-600" />
                          <span className="font-medium text-gray-700">Address Book</span>
                        </Link>

                        <Link to="/settings" onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 hover:bg-purple-50 transition-colors">
                          <Settings size={18} className="text-purple-600" />
                          <span className="font-medium text-gray-700">Settings</span>
                        </Link>

                        <div className="border-t border-gray-100 mt-2">
                          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 transition-colors text-left">
                            <LogOut size={18} className="text-red-600" />
                            <span className="font-medium text-red-600">Logout</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 hover:bg-purple-50 rounded-lg transition-colors"
              >
                {isMobileMenuOpen ? <X className="text-gray-700" size={24} /> : <Menu className="text-gray-700" size={24} />}
              </button>
            </div>
          </div>
        </div>

        {isSearchOpen && (
          <div ref={searchRef} className="border-t border-gray-100 py-4 animate-slideDown">
            <div className="max-w-7xl mx-auto px-6">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for products..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  autoFocus
                />
              </form>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="absolute top-[72px] left-0 right-0 bottom-0 bg-white overflow-y-auto animate-slideDown">
            <div className="p-6 space-y-4">
              {isLoggedIn && user && (
                <div className="bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl p-4 mb-6 text-white">
                  <p className="text-sm opacity-90">Welcome back,</p>
                  <p className="font-bold text-xl">{getFirstName()}! 👋</p>
                  <p className="text-sm opacity-90 mt-1 truncate">{user.email}</p>
                </div>
              )}

              <form onSubmit={handleSearch} className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for products..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </form>

              <Link to="/" className="block py-3 font-semibold text-gray-700 hover:text-purple-600 transition-colors">
                Home
              </Link>

              <Link to="/products" className="block py-3 font-semibold text-gray-700 hover:text-purple-600 transition-colors">
                All Products
              </Link>

              <div className="border-t border-gray-200 my-4" />

              <p className="text-sm font-bold text-gray-500 uppercase mb-2">Categories</p>
              {categories.length > 0 ? (
                categories.map((category) => (
                  <Link
                    key={category._id}
                    to={`/products?category=${category.slug || category._id}`}
                    className="block py-2 text-gray-700 hover:text-purple-600 transition-colors"
                  >
                    {category.icon || '📦'} {category.categoryName}
                  </Link>
                ))
              ) : (
                <p className="text-sm text-gray-500 py-2">No categories available</p>
              )}

              <div className="border-t border-gray-200 my-4" />

              <Link to="/about" className="block py-3 font-semibold text-gray-700 hover:text-purple-600 transition-colors">
                About Us
              </Link>

              <Link to="/contact" className="block py-3 font-semibold text-gray-700 hover:text-purple-600 transition-colors">
                Contact
              </Link>

              {isLoggedIn ? (
                <>
                  <div className="border-t border-gray-200 my-4" />
                  <p className="text-sm font-bold text-gray-500 uppercase mb-2">My Account</p>
                  <Link to="/profile" className="flex items-center gap-3 py-2 text-gray-700 hover:text-purple-600 transition-colors">
                    <UserCircle size={18} />
                    Your Account
                  </Link>
                  <Link to="/orders" className="flex items-center gap-3 py-2 text-gray-700 hover:text-purple-600 transition-colors">
                    <Package size={18} />
                    My Orders
                  </Link>
                  <Link to="/wishlist" className="flex items-center gap-3 py-2 text-gray-700 hover:text-purple-600 transition-colors">
                    <Heart size={18} />
                    My Wishlist
                  </Link>
                  <Link to="/addresses" className="flex items-center gap-3 py-2 text-gray-700 hover:text-purple-600 transition-colors">
                    <MapPin size={18} />
                    Address Book
                  </Link>
                  <Link to="/settings" className="flex items-center gap-3 py-2 text-gray-700 hover:text-purple-600 transition-colors">
                    <Settings size={18} />
                    Settings
                  </Link>

                  <div className="border-t border-gray-200 my-4" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 py-3 text-red-600 hover:text-red-700 transition-colors w-full bg-red-50 rounded-xl px-4"
                  >
                    <LogOut size={18} />
                    <span className="font-semibold">Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="border-t border-gray-200 my-4" />
                  <Link to="/login" className="block w-full py-3 text-center bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition-colors mb-3">
                    Login
                  </Link>
                  <Link to="/register" className="block w-full py-3 text-center border-2 border-purple-600 text-purple-600 font-bold rounded-xl hover:bg-purple-50 transition-colors">
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="h-20" />

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default Navbar;