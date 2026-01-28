import React, { useEffect } from 'react';
import { 
  CheckCircle, 
  Package, 
  MapPin, 
  CreditCard,
  Calendar,
  Download,
  Home,
  ShoppingBag
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order;

  useEffect(() => {
    if (!order) {
      navigate('/');
    }
  }, [order, navigate]);

  if (!order) {
    return null;
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const estimatedDelivery = () => {
    const delivery = new Date();
    delivery.setDate(delivery.getDate() + 7); // 7 days from now
    return delivery.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-50">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6">
            <CheckCircle className="text-green-600" size={56} />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Order Placed Successfully!</h1>
          <p className="text-xl text-gray-600">
            Thank you for your purchase. Your order has been received.
          </p>
        </div>

        {/* Order Number */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-800 rounded-2xl shadow-lg p-8 mb-8 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-purple-200 text-sm mb-1">Order Number</p>
              <p className="text-3xl font-bold">#{order.orderNumber}</p>
            </div>
            <div className="text-center md:text-right">
              <p className="text-purple-200 text-sm mb-1">Order Date</p>
              <p className="text-lg font-semibold">{formatDate(order.orderDate)}</p>
            </div>
          </div>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Details</h2>

          {/* Order Items */}
          <div className="space-y-4 mb-8">
            {order.items.map((item) => (
              <div key={item.variantId} className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                <img
                  src={item.image ? `http://localhost:5000/${item.image}` : 'https://via.placeholder.com/100'}
                  alt={item.productName}
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-600 mb-1">
                    Color: {item.color?.colorName} • Size: {item.size?.sizeName}
                  </p>
                  <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-purple-600">{formatPrice(item.price * item.quantity)}</p>
                  <p className="text-sm text-gray-500">{formatPrice(item.price)} each</p>
                </div>
              </div>
            ))}
          </div>

          {/* Price Summary */}
          <div className="border-t border-gray-200 pt-6">
            <div className="space-y-3">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span className="font-semibold">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span className="font-semibold">
                  {order.shipping === 0 ? <span className="text-green-600">FREE</span> : formatPrice(order.shipping)}
                </span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Tax (GST 18%)</span>
                <span className="font-semibold">{formatPrice(order.tax)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-gray-900 pt-3 border-t border-gray-200">
                <span>Total</span>
                <span className="text-purple-600">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Shipping & Payment Info */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Shipping Address */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <MapPin className="text-purple-600" size={20} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Shipping Address</h3>
            </div>
            <div className="space-y-1 text-gray-600">
              <p className="font-semibold text-gray-900">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
              <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
              <p>{order.shippingAddress.pincode}</p>
              <p className="pt-2">Phone: {order.shippingAddress.phone}</p>
              <p>Email: {order.shippingAddress.email}</p>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <CreditCard className="text-purple-600" size={20} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Payment Method</h3>
            </div>
            <div className="space-y-3">
              <p className="font-semibold text-gray-900">
                {order.paymentMethod === 'cod' && '💵 Cash on Delivery'}
                {order.paymentMethod === 'card' && '💳 Credit/Debit Card'}
                {order.paymentMethod === 'upi' && '📱 UPI Payment'}
                {order.paymentMethod === 'wallet' && '👛 Wallet'}
              </p>
              {order.paymentMethod === 'cod' && (
                <p className="text-sm text-gray-600">
                  Please keep exact change ready when receiving your order.
                </p>
              )}
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Calendar className="text-purple-600" size={20} />
                <div>
                  <p className="font-semibold text-gray-900">Estimated Delivery</p>
                  <p>{estimatedDelivery()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Status */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Order Status</h3>
          <div className="flex items-center justify-between">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
                <CheckCircle className="text-green-600" size={24} />
              </div>
              <p className="text-sm font-semibold text-green-600">Order Placed</p>
            </div>
            <div className="flex-1 h-1 bg-gray-300 mx-4"></div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-2">
                <Package className="text-gray-400" size={24} />
              </div>
              <p className="text-sm font-semibold text-gray-400">Processing</p>
            </div>
            <div className="flex-1 h-1 bg-gray-300 mx-4"></div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-2">
                <Package className="text-gray-400" size={24} />
              </div>
              <p className="text-sm font-semibold text-gray-400">Shipped</p>
            </div>
            <div className="flex-1 h-1 bg-gray-300 mx-4"></div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-2">
                <CheckCircle className="text-gray-400" size={24} />
              </div>
              <p className="text-sm font-semibold text-gray-400">Delivered</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/homePage"
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-purple-600 to-purple-800 text-white rounded-xl font-bold hover:shadow-xl transition-all"
          >
            <Home size={20} />
            Continue Shopping
          </Link>
          <button
            onClick={() => window.print()}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 border-2 border-purple-600 text-purple-600 rounded-xl font-bold hover:bg-purple-50 transition-all"
          >
            <Download size={20} />
            Download Invoice
          </button>
        </div>

        {/* Contact Support */}
        <div className="mt-8 text-center p-6 bg-purple-50 rounded-xl">
          <p className="text-gray-600 mb-2">
            Need help with your order?
          </p>
          <p className="text-purple-600 font-semibold">
            Contact us at support@yourstore.com or call 1800-123-4567
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;