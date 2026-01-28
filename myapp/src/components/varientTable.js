import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, X, Save, Package, Palette, Ruler, Tag, Image as ImageIcon, ShoppingBag } from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const VarientTable = () => {
  const [variants, setVariants] = useState([]);
  const [filteredVariants, setFilteredVariants] = useState([]);
  const [products, setProducts] = useState([]);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [imagePreview, setImagePreview] = useState([]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Filters
  const [filterProduct, setFilterProduct] = useState('');
  const [filterColor, setFilterColor] = useState('');
  const [filterSize, setFilterSize] = useState('');
  
  const [formData, setFormData] = useState({
    product: '',
    color: '',
    size: '',
    sku: '',
    price: '',
    stock: '',
    status: 'active',
  });

  const [images, setImages] = useState([]);

  useEffect(() => {
    fetchVariants();
    fetchProducts();
    fetchColors();
    fetchSizes();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchTerm, variants, filterProduct, filterColor, filterSize]);

  const applyFilters = () => {
    let filtered = variants;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(variant =>
        variant.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        variant.product?.productName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Product filter
    if (filterProduct) {
      filtered = filtered.filter(variant => variant.product?._id === filterProduct);
    }

    // Color filter
    if (filterColor) {
      filtered = filtered.filter(variant => variant.color?._id === filterColor);
    }

    // Size filter
    if (filterSize) {
      filtered = filtered.filter(variant => variant.size?._id === filterSize);
    }

    setFilteredVariants(filtered);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(filteredVariants.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentVariants = filteredVariants.slice(startIndex, endIndex);

  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const fetchVariants = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('http://localhost:5000/api/variant');
      if (data.success) {
        setVariants(data.data);
        setFilteredVariants(data.data);
      }
    } catch (error) {
      console.error('Error fetching variants:', error);
      toast.error('Failed to fetch variants');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/product');
      if (data.success) {
        setProducts(data.data.filter(p => p.status === 'active'));
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchColors = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/color');
      if (data.success) {
        setColors(data.data.filter(c => c.status === 'active'));
      }
    } catch (error) {
      console.error('Error fetching colors:', error);
    }
  };

  const fetchSizes = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/size');
      if (data.success) {
        setSizes(data.data.filter(s => s.status === 'active'));
      }
    } catch (error) {
      console.error('Error fetching sizes:', error);
    }
  };

  const handleOpenForm = (mode, variant = null) => {
    setFormMode(mode);
    setSelectedVariant(variant);
    
    if (mode === 'edit' && variant) {
      setFormData({
        product: variant.product?._id || '',
        color: variant.color?._id || '',
        size: variant.size?._id || '',
        sku: variant.sku,
        price: variant.price,
        stock: variant.stock,
        status: variant.status,
      });
      setImagePreview(variant.images || []);
    } else {
      setFormData({
        product: '',
        color: '',
        size: '',
        sku: '',
        price: '',
        stock: '',
        status: 'active',
      });
      setImagePreview([]);
    }
    
    setImages([]);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setFormData({
      product: '',
      color: '',
      size: '',
      sku: '',
      price: '',
      stock: '',
      status: 'active',
    });
    setImages([]);
    setImagePreview([]);
    setSelectedVariant(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreview(previews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const submitData = new FormData();
    submitData.append('product', formData.product);
    submitData.append('color', formData.color);
    submitData.append('size', formData.size);
    submitData.append('sku', formData.sku.toUpperCase());
    submitData.append('price', formData.price);
    submitData.append('stock', formData.stock);
    submitData.append('status', formData.status);

images.forEach((image) => {
  submitData.append("images", image);
});

if (formMode === "edit") {
  submitData.append("replaceImages", "true");
}
    const submitPromise = formMode === 'create'
      ? axios.post('http://localhost:5000/api/variant', submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      : axios.put(`http://localhost:5000/api/variant/${selectedVariant._id}`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

    toast.promise(
      submitPromise,
      {
        loading: formMode === 'create' ? 'Creating variant...' : 'Updating variant...',
        success: () => {
          fetchVariants();
          handleCloseForm();
          return formMode === 'create' 
            ? `Variant "${formData.sku}" created successfully!` 
            : `Variant "${formData.sku}" updated successfully!`;
        },
        error: (err) => {
          return err.response?.data?.message || 'Operation failed';
        },
      }
    );
  };

  const handleDelete = async (id, sku) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete variant "${sku}"?`);
    
    if (confirmDelete) {
      toast.promise(
        axios.delete(`http://localhost:5000/api/variant/${id}`),
        {
          loading: 'Deleting variant...',
          success: () => {
            fetchVariants();
            return `Variant "${sku}" deleted successfully!`;
          },
          error: 'Failed to delete variant',
        }
      );
    }
  };

  const clearFilters = () => {
    setFilterProduct('');
    setFilterColor('');
    setFilterSize('');
    setSearchTerm('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-100 p-6">
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#363636',
            fontWeight: '500',
            borderRadius: '12px',
            padding: '16px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          },
          success: {
            duration: 3000,
            iconTheme: { primary: '#10b981', secondary: '#fff' },
            style: { border: '2px solid #10b981' },
          },
          error: {
            duration: 4000,
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
            style: { border: '2px solid #ef4444' },
          },
          loading: {
            iconTheme: { primary: '#a855f7', secondary: '#fff' },
            style: { border: '2px solid #a855f7' },
          },
        }}
      />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-purple-900 rounded-2xl shadow-2xl p-8 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <ShoppingBag className="text-white" size={28} />
                </div>
                <h1 className="text-4xl font-bold text-white font-heading">
                  Variant Master
                </h1>
              </div>
              <p className="text-purple-200 text-lg ml-15">
                Manage product variants (Color + Size combinations)
              </p>
            </div>

            <button
              onClick={() => handleOpenForm('create')}
              className="bg-white text-purple-600 px-6 py-3 rounded-xl font-semibold 
                       hover:bg-purple-50 transition-all duration-300 flex items-center gap-2
                       shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              <Plus size={20} />
              Add New Variant
            </button>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 space-y-4">
          {/* Search */}
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by SKU or product name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-gray-600">
                <Tag size={20} />
                <span className="font-medium">Total: {filteredVariants.length}</span>
              </div>
              
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none 
                         focus:ring-2 focus:ring-purple-500"
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
              </select>
            </div>
          </div>

          {/* Advanced Filters */}
          <div className="grid md:grid-cols-4 gap-4">
            <select
              value={filterProduct}
              onChange={(e) => setFilterProduct(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none 
                       focus:ring-2 focus:ring-purple-500"
            >
              <option value="">All Products</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.productName}
                </option>
              ))}
            </select>

            <select
              value={filterColor}
              onChange={(e) => setFilterColor(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none 
                       focus:ring-2 focus:ring-purple-500"
            >
              <option value="">All Colors</option>
              {colors.map((color) => (
                <option key={color._id} value={color._id}>
                  {color.colorName}
                </option>
              ))}
            </select>

            <select
              value={filterSize}
              onChange={(e) => setFilterSize(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none 
                       focus:ring-2 focus:ring-purple-500"
            >
              <option value="">All Sizes</option>
              {sizes.map((size) => (
                <option key={size._id} value={size._id}>
                  {size.sizeName}
                </option>
              ))}
            </select>

            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium
                       hover:bg-gray-200 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Variants Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
          ) : currentVariants.length === 0 ? (
            <div className="text-center py-20">
              <ShoppingBag className="mx-auto text-gray-400 mb-4" size={64} />
              <p className="text-gray-500 text-lg">No variants found</p>
              <button
                onClick={() => handleOpenForm('create')}
                className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
              >
                Create your first variant
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-purple-600 to-purple-800 text-white">
                    <th className="px-6 py-4 text-left font-semibold">S.No</th>
                    <th className="px-6 py-4 text-left font-semibold">Image</th>
                    <th className="px-6 py-4 text-left font-semibold">Product</th>
                    <th className="px-6 py-4 text-left font-semibold">Color</th>
                    <th className="px-6 py-4 text-left font-semibold">Size</th>
                    <th className="px-6 py-4 text-left font-semibold">SKU</th>
                    <th className="px-6 py-4 text-left font-semibold">Price</th>
                    <th className="px-6 py-4 text-left font-semibold">Stock</th>
                    <th className="px-6 py-4 text-left font-semibold">Status</th>
                    <th className="px-6 py-4 text-center font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentVariants.map((variant, index) => (
                    <tr
                      key={variant._id}
                      className="border-b border-gray-200 hover:bg-purple-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-gray-700">{startIndex + index + 1}</td>
                      <td className="px-6 py-4">
                        {variant.images && variant.images.length > 0 ? (
                          <img
                            src={`http://localhost:5000/${variant.images[0]}`}
                            alt={variant.sku}
                            className="w-16 h-16 object-cover rounded-lg border-2 border-purple-200"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                            <ImageIcon size={24} className="text-gray-400" />
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Package size={18} className="text-purple-600" />
                          <span className="font-medium text-gray-900">
                            {variant.product?.productName || 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-8 h-8 rounded-full border-2 border-gray-300"
                            style={{ backgroundColor: variant.color?.colorCode }}
                            title={variant.color?.colorName}
                          />
                          <span className="text-gray-700">{variant.color?.colorName || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                          {variant.size?.sizeName || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono text-sm font-semibold text-gray-700">
                        {variant.sku}
                      </td>
                      <td className="px-6 py-4 text-green-600 font-bold">
                        ₹{variant.price}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          variant.stock > 10
                            ? 'bg-green-100 text-green-700'
                            : variant.stock > 0
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {variant.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          variant.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {variant.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenForm('edit', variant)}
                            className="p-2 bg-purple-100 text-purple-600 rounded-lg 
                                     hover:bg-purple-200 transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(variant._id, variant.sku)}
                            className="p-2 bg-red-100 text-red-600 rounded-lg 
                                     hover:bg-red-200 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && filteredVariants.length > 0 && totalPages > 1 && (
            <div className="border-t border-gray-200 px-6 py-4">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="text-sm text-gray-600">
                  Showing <span className="font-semibold text-purple-600">{startIndex + 1}</span> to{' '}
                  <span className="font-semibold text-purple-600">{Math.min(endIndex, filteredVariants.length)}</span> of{' '}
                  <span className="font-semibold text-purple-600">{filteredVariants.length}</span> variants
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={goToPreviousPage}
                    disabled={currentPage === 1}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      currentPage === 1
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-white border-2 border-purple-200 text-purple-600 hover:bg-purple-50'
                    }`}
                  >
                    Previous
                  </button>

                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <button
                          key={page}
                          onClick={() => goToPage(page)}
                          className={`w-10 h-10 rounded-lg font-medium transition-all ${
                            currentPage === page
                              ? 'bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-lg'
                              : 'border-2 border-purple-200 text-purple-600 hover:bg-purple-50'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={goToNextPage}
                    disabled={currentPage === totalPages}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      currentPage === totalPages
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-white border-2 border-purple-200 text-purple-600 hover:bg-purple-50'
                    }`}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Variant Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-purple-600 to-purple-800 p-6 rounded-t-2xl sticky top-0 z-10">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <ShoppingBag className="text-white" size={24} />
                  </div>
                  <h2 className="text-2xl font-bold text-white">
                    {formMode === 'create' ? 'Create New Variant' : 'Edit Variant'}
                  </h2>
                </div>
                <button onClick={handleCloseForm} className="text-white hover:bg-white/20 p-2 rounded-lg">
                  <X size={24} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Product */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Product <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="product"
                    value={formData.product}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="">Select Product</option>
                    {products.map((product) => (
                      <option key={product._id} value={product._id}>
                        {product.productName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Color */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Color <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="color"
                    value={formData.color}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="">Select Color</option>
                    {colors.map((color) => (
                      <option key={color._id} value={color._id}>
                        {color.colorName}
                      </option>
                    ))}
                  </select>
                  {formData.color && colors.find(c => c._id === formData.color) && (
                    <div className="mt-2 flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-full border-2 border-gray-300"
                        style={{ backgroundColor: colors.find(c => c._id === formData.color).colorCode }}
                      />
                      <span className="text-sm text-gray-600">
                        {colors.find(c => c._id === formData.color).colorName}
                      </span>
                    </div>
                  )}
                </div>

                {/* Size */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Size <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="size"
                    value={formData.size}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select Size</option>
                    {sizes.map((size) => (
                      <option key={size._id} value={size._id}>
                        {size.sizeName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SKU */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    SKU <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="sku"
                    value={formData.sku}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg font-mono
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="e.g., PROD-RED-XL"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Unique identifier for this variant</p>
                </div>

                {/* Price */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Price (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Stock Quantity <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>

                {/* Images */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Variant Images (Max 5)
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  {imagePreview.length > 0 && (
                    <div className="mt-4 grid grid-cols-5 gap-4">
                      {imagePreview.map((preview, index) => (
                        <img
                          key={index}
                          src={preview.startsWith('blob:') ? preview : `http://localhost:5000/${preview}`}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border-2 border-purple-200"
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Status */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="status"
                        value="active"
                        checked={formData.status === 'active'}
                        onChange={handleInputChange}
                        className="w-4 h-4"
                      />
                      <span>Active</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="status"
                        value="inactive"
                        checked={formData.status === 'inactive'}
                        onChange={handleInputChange}
                        className="w-4 h-4"
                      />
                      <span>Inactive</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-600 to-purple-800 text-white 
                           px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all 
                           flex items-center justify-center gap-2"
                >
                  <Save size={20} />
                  {formMode === 'create' ? 'Create Variant' : 'Update Variant'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg 
                           font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VarientTable;