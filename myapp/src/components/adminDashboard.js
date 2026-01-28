import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  ShoppingCart, 
  Package, 
  Users, 
  DollarSign, 
  AlertTriangle,
  Eye,
  Calendar,
  BarChart3,
  Activity
} from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    totalUsers: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all required data in parallel
      const [
        productsRes,
        usersRes,
        ordersRes,
        variantsRes
      ] = await Promise.all([
        axios.get('http://localhost:5000/api/product'),
        axios.get('http://localhost:5000/api/user').catch(() => ({ data: { success: true, data: [] } })),
        axios.get('http://localhost:5000/api/order').catch(() => ({ data: { success: true, data: [] } })),
        axios.get('http://localhost:5000/api/variant').catch(() => ({ data: { success: true, data: [] } }))
      ]);

      const products = productsRes.data.success ? productsRes.data.data : [];
      const users = usersRes.data.success ? usersRes.data.data : [];
      const orders = ordersRes.data.success ? ordersRes.data.data : [];
      const variants = variantsRes.data.success ? variantsRes.data.data : [];

      // Calculate stats
      const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      const pendingOrders = orders.filter(order => order.status === 'pending').length;

      // Find low stock variants (stock <= 10)
      const lowStock = variants.filter(v => v.stock <= 10 && v.status === 'active');

      // Get recent orders (last 5)
      const recent = orders
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      // Calculate top products (mock data for now)
      const productSales = products.slice(0, 5).map((product, index) => ({
        ...product,
        sales: Math.floor(Math.random() * 100) + 20, // Mock sales data
        revenue: Math.floor(Math.random() * 50000) + 10000 // Mock revenue
      }));

      setStats({
        totalOrders: orders.length,
        totalRevenue: totalRevenue,
        totalProducts: products.length,
        totalUsers: users.length,
        pendingOrders: pendingOrders,
        lowStockProducts: lowStock.length,
      });

      setRecentOrders(recent);
      setLowStockItems(lowStock.slice(0, 5)); // Top 5 low stock
      setTopProducts(productSales);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      shipped: 'bg-purple-100 text-purple-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-100 p-6">
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-purple-900 rounded-2xl shadow-2xl p-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <BarChart3 className="text-white" size={28} />
                </div>
                <h1 className="text-4xl font-bold text-white font-heading">
                  Dashboard
                </h1>
              </div>
              <p className="text-purple-200 text-lg ml-15">
                Welcome back! Here's your business overview
              </p>
            </div>
            <div className="text-right">
              <p className="text-purple-200 text-sm">Last updated</p>
              <p className="text-white font-semibold">{new Date().toLocaleTimeString()}</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Orders */}
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <ShoppingCart className="text-blue-600" size={24} />
                  </div>
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-semibold">
                    {stats.pendingOrders} Pending
                  </span>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">Total Orders</h3>
                <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
                <div className="mt-3 flex items-center text-sm">
                  <TrendingUp className="text-green-500 mr-1" size={16} />
                  <span className="text-green-500 font-semibold">+12.5%</span>
                  <span className="text-gray-500 ml-1">vs last month</span>
                </div>
              </div>

              {/* Total Revenue */}
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="text-green-600" size={24} />
                  </div>
                  <span className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded-full font-semibold">
                    Revenue
                  </span>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">Total Revenue</h3>
                <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</p>
                <div className="mt-3 flex items-center text-sm">
                  <TrendingUp className="text-green-500 mr-1" size={16} />
                  <span className="text-green-500 font-semibold">+8.2%</span>
                  <span className="text-gray-500 ml-1">vs last month</span>
                </div>
              </div>

              {/* Total Products */}
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Package className="text-purple-600" size={24} />
                  </div>
                  <span className="text-xs bg-purple-50 text-purple-600 px-2 py-1 rounded-full font-semibold">
                    Products
                  </span>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">Total Products</h3>
                <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
                <div className="mt-3 flex items-center text-sm">
                  <Activity className="text-purple-500 mr-1" size={16} />
                  <span className="text-purple-500 font-semibold">{stats.lowStockProducts}</span>
                  <span className="text-gray-500 ml-1">low stock items</span>
                </div>
              </div>

              {/* Total Users */}
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Users className="text-orange-600" size={24} />
                  </div>
                  <span className="text-xs bg-orange-50 text-orange-600 px-2 py-1 rounded-full font-semibold">
                    Customers
                  </span>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">Total Users</h3>
                <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                <div className="mt-3 flex items-center text-sm">
                  <TrendingUp className="text-green-500 mr-1" size={16} />
                  <span className="text-green-500 font-semibold">+5.7%</span>
                  <span className="text-gray-500 ml-1">new this month</span>
                </div>
              </div>
            </div>

            {/* Charts & Tables Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Products */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <TrendingUp className="text-purple-600" size={24} />
                    Top Products
                  </h2>
                  <button className="text-purple-600 text-sm font-semibold hover:text-purple-700">
                    View All →
                  </button>
                </div>
                <div className="space-y-4">
                  {topProducts.length > 0 ? (
                    topProducts.map((product, index) => (
                      <div key={product._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-purple-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center font-bold text-purple-600">
                            #{index + 1}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{product.productName}</p>
                            <p className="text-sm text-gray-500">{product.sales} sales</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600">{formatCurrency(product.revenue)}</p>
                          <p className="text-xs text-gray-500">revenue</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Package className="mx-auto mb-2 text-gray-400" size={48} />
                      <p>No products data available</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Low Stock Alerts */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <AlertTriangle className="text-red-600" size={24} />
                    Low Stock Alerts
                  </h2>
                  <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-semibold">
                    {stats.lowStockProducts} Items
                  </span>
                </div>
                <div className="space-y-3">
                  {lowStockItems.length > 0 ? (
                    lowStockItems.map((variant) => (
                      <div key={variant._id} className="flex items-center justify-between p-3 border-l-4 border-red-500 bg-red-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          {variant.images && variant.images.length > 0 ? (
                            <img
                              src={`http://localhost:5000/${variant.images[0]}`}
                              alt={variant.sku}
                              className="w-12 h-12 object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                              <Package size={20} className="text-gray-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900">{variant.product?.productName}</p>
                            <p className="text-xs text-gray-600 font-mono">{variant.sku}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                            variant.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {variant.stock} left
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <AlertTriangle className="mx-auto mb-2 text-gray-400" size={48} />
                      <p>All products well stocked! 🎉</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <ShoppingCart className="text-purple-600" size={24} />
                  Recent Orders
                </h2>
                <button className="text-purple-600 text-sm font-semibold hover:text-purple-700">
                  View All Orders →
                </button>
              </div>
              <div className="overflow-x-auto">
                {recentOrders.length > 0 ? (
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Order ID</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Customer</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Amount</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                        <th className="text-center py-3 px-4 text-sm font-semibold text-gray-600">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((order) => (
                        <tr key={order._id} className="border-b border-gray-100 hover:bg-purple-50 transition-colors">
                          <td className="py-3 px-4">
                            <span className="font-mono text-sm font-semibold text-purple-600">
                              #{order.orderNumber || order._id.slice(-6).toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-semibold text-gray-900">{order.user?.name || 'Guest'}</p>
                              <p className="text-xs text-gray-500">{order.user?.email}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2 text-gray-600">
                              <Calendar size={14} />
                              <span className="text-sm">{formatDate(order.createdAt)}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-green-600">
                              {formatCurrency(order.totalAmount)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors">
                              <Eye size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <ShoppingCart className="mx-auto mb-2 text-gray-400" size={64} />
                    <p className="text-lg">No orders yet</p>
                    <p className="text-sm">Orders will appear here once customers start purchasing</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Today's Orders</h3>
                  <ShoppingCart size={24} />
                </div>
                <p className="text-4xl font-bold mb-2">
                  {recentOrders.filter(o => {
                    const today = new Date().toDateString();
                    return new Date(o.createdAt).toDateString() === today;
                  }).length}
                </p>
                <p className="text-blue-100">New orders today</p>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Avg Order Value</h3>
                  <DollarSign size={24} />
                </div>
                <p className="text-4xl font-bold mb-2">
                  {formatCurrency(stats.totalOrders > 0 ? stats.totalRevenue / stats.totalOrders : 0)}
                </p>
                <p className="text-green-100">Per order average</p>
              </div>

              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Active Products</h3>
                  <Package size={24} />
                </div>
                <p className="text-4xl font-bold mb-2">{stats.totalProducts}</p>
                <p className="text-purple-100">Ready to sell</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;