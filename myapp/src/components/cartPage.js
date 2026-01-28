import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  Tag,
  X,
  Package,
  Heart
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import axios from 'axios';

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    loadCart();
    const handleCartUpdate = () => loadCart();
    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  const loadCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartItems(cart);
  };

  const updateCart = (updatedCart) => {
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    setCartItems(updatedCart);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  /* =========================
     QUANTITY UPDATE (FIXED)
  ========================== */
  const updateQuantity = async (variantId, newQuantity) => {
    const item = cartItems.find(i => i.variantId === variantId);
    if (!item) return;

    if (newQuantity < 1) {
      toast.error('Quantity must be at least 1');
      return;
    }

    try {
      const { data } = await axios.get(`http://localhost:5000/api/variant/${variantId}`);
      const availableStock = data.data.stock;

      if (newQuantity > availableStock) {
        toast.error(`Only ${availableStock} units available`);
        return;
      }

      const updatedCart = cartItems.map(i =>
        i.variantId === variantId ? { ...i, quantity: newQuantity } : i
      );

      updateCart(updatedCart);
      toast.success('Quantity updated');
    } catch (err) {
      toast.error('Unable to check stock');
    }
  };

  const removeItem = (variantId, productName) => {
    const updatedCart = cartItems.filter(item => item.variantId !== variantId);
    updateCart(updatedCart);
    toast.success(`${productName} removed from cart`);
  };

  const clearCart = () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      updateCart([]);
      toast.success('Cart cleared');
    }
  };

  const applyPromoCode = () => {
    const validCodes = {
      WELCOME50: 0.5,
      SAVE10: 0.1,
      SAVE20: 0.2,
      FIRSTORDER: 0.15,
    };

    const code = promoCode.toUpperCase();
    if (validCodes[code]) {
      setDiscount(validCodes[code]);
      toast.success(`${code} applied`);
    } else {
      setDiscount(0);
      toast.error('Invalid promo code');
    }
  };

  const removePromoCode = () => {
    setDiscount(0);
    setPromoCode('');
    toast.success('Promo removed');
  };

  const calculateSubtotal = () =>
    cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const calculateDiscount = () => calculateSubtotal() * discount;

  const calculateShipping = () =>
    calculateSubtotal() >= 999 ? 0 : 99;

  const calculateTax = () =>
    (calculateSubtotal() - calculateDiscount()) * 0.18;

  const calculateTotal = () =>
    calculateSubtotal() - calculateDiscount() + calculateShipping() + calculateTax();

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);

  /* =========================
     CHECKOUT STOCK VERIFY
  ========================== */
  const handleCheckout = async () => {
    // 1️⃣ Empty cart check
    if (!cartItems || cartItems.length === 0) {
      toast.custom((t) => (
        <div
          className={`bg-white shadow-xl rounded-xl p-4 flex items-center gap-3 border-l-4 border-red-500 ${t.visible ? 'animate-enter' : 'animate-leave'
            }`}
        >
          <span className="text-red-500 text-xl">🛒</span>
          <div>
            <p className="font-semibold text-gray-800">
              Your cart is empty
            </p>
            <p className="text-sm text-gray-500">
              Add products before proceeding to checkout
            </p>
          </div>
        </div>
      ));
      return;
    }

    try {
      for (const item of cartItems) {
        const { data } = await axios.get(`http://localhost:5000/api/variant/${item.variantId}`);
        if (item.quantity > data.data.stock) {
          toast.error(
            `${item.productName} has only ${data.stock} units left`
          );
          return;
        }
      }
      navigate('/checkout');
    } catch (err) {
      toast.error('Unable to verify stock');
    }
  };

  /* =========================
     CART ITEM COMPONENT
  ========================== */
  const CartItem = ({ item }) => (
    <div className="bg-white rounded-xl shadow-md p-6 flex gap-6">
      <Link to={`/products/${item.productSlug}`}>
        <img
          src={item.image ? `http://localhost:5000/${item.image}` : 'https://via.placeholder.com/200'}
          alt={item.productName}
          className="w-32 h-32 object-cover rounded-lg"
        />
      </Link>

      <div className="flex-1">
        <Link to={`/products/${item.productSlug}`} className="text-xl font-bold">
          {item.productName}
        </Link>

        <p className="text-sm text-gray-500 mt-1">SKU: {item.sku}</p>

        <div className="flex items-center gap-3 mt-4">
          <button
            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
            disabled={item.quantity <= 1}
          >
            <Minus size={16} />
          </button>

          <span className="font-bold">{item.quantity}</span>

          <button
            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      <div className="text-right">
        <p className="font-bold text-purple-600">
          {formatPrice(item.price * item.quantity)}
        </p>
        <button
          onClick={() => removeItem(item.variantId, item.productName)}
          className="text-red-600 mt-2"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-50">
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto px-6 py-8">
        {cartItems.length === 0 ? (
              // ✅ EMPTY CART STATE
              <div className="flex flex-col items-center justify-center bg-white rounded-2xl shadow-xl p-12 text-center max-w-xl mx-auto">
                <div className="w-20 h-20 flex items-center justify-center rounded-full bg-purple-100 mb-6">
                  <span className="text-4xl">🛒</span>
                </div>

                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Your cart is empty
                </h2>

                <p className="text-gray-500 mb-6">
                  Looks like you haven’t added anything yet.
                </p>

                <Link
                  to="/products"
                  className="inline-block bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 transition"
                >
                  Continue Shopping
                </Link>
              </div>
            ) : (
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                  {cartItems.map(item => (
                    <CartItem key={item.variantId} item={item} />
                  ))}
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <p className="font-bold mb-3">Total</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {formatPrice(calculateTotal())}
                  </p>

                  <button
                    onClick={handleCheckout}
                    className="mt-6 w-full bg-purple-600 text-white py-3 rounded-lg"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </div>
            )
          }
      </div>
    </div>
  );
};

export default CartPage;
