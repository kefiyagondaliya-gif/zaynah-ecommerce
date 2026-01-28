import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, X, Save, Package, Tag, Image as ImageIcon, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const ProductTable = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [formMode, setFormMode] = useState('create');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [imagePreview, setImagePreview] = useState([]);

    const [formData, setFormData] = useState({
        productName: '',
        category: '',
        brand: '',
        price: '',
        discount: '',
        stock: '',
        description: '',
        status: 'active',
    });

    const [images, setImages] = useState([]);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // Fetch all data
    useEffect(() => {
        fetchProducts();
        fetchCategories();
        fetchBrands();
    }, []);

    // Filter products based on search
    useEffect(() => {
        const filtered = products.filter(product =>
            product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category?.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.brand?.brandName.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredProducts(filtered);
        setCurrentPage(1); // Reset to first page when search changes
    }, [searchTerm, products]);

    // Calculate pagination
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentProducts = filteredProducts.slice(startIndex, endIndex);

    // Pagination handlers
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

    const handleKeyUp = async (e) => {
        if (e.key === 'Enter') {
            fetchProducts();
        }
    }

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('http://localhost:5000/api/product', {
                params: {
                    search: searchTerm
                }
            });
            if (data.success) {
                setProducts(data.data);
                setFilteredProducts(data.data);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            toast.error('Failed to fetch products');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/category');
            if (data.success) {
                setCategories(data.data.filter(cat => cat.status === 'active'));
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchBrands = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/brand');
            if (data.success) {
                setBrands(data.data.filter(brand => brand.status === 'active'));
            }
        } catch (error) {
            console.error('Error fetching brands:', error);
        }
    };

    const handleOpenForm = (mode, product = null) => {
        setFormMode(mode);
        setSelectedProduct(product);

        if (mode === 'edit' && product) {
            setFormData({
                productName: product.productName,
                category: product.category?._id || '',
                brand: product.brand?._id || '',
                price: product.price,
                discount: product.discount || '',
                stock: product.stock,
                description: product.description || '',
                status: product.status,
            });
            setImagePreview(product.images || []);
        } else {
            setFormData({
                productName: '',
                category: '',
                brand: '',
                price: '',
                discount: '',
                stock: '',
                description: '',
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
            productName: '',
            category: '',
            brand: '',
            price: '',
            discount: '',
            stock: '',
            description: '',
            status: 'active',
        });
        setImages([]);
        setImagePreview([]);
        setSelectedProduct(null);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setImages(files);

        // Create preview URLs
        const previews = files.map(file => URL.createObjectURL(file));
        setImagePreview(previews);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const submitData = new FormData();
        submitData.append('productName', formData.productName);
        submitData.append('category', formData.category);
        submitData.append('brand', formData.brand);
        submitData.append('price', formData.price);
        submitData.append('discount', formData.discount || 0);
        submitData.append('stock', formData.stock);
        submitData.append('description', formData.description);
        submitData.append('status', formData.status);

        // Append images
        images.forEach((image) => {
            submitData.append('images', image);
        });

        const submitPromise = formMode === 'create'
            ? axios.post('http://localhost:5000/api/product/create', submitData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            : axios.put(`http://localhost:5000/api/product/update/${selectedProduct._id}`, submitData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

        toast.promise(
            submitPromise,
            {
                loading: formMode === 'create' ? 'Creating product...' : 'Updating product...',
                success: () => {
                    fetchProducts();
                    handleCloseForm();
                    return formMode === 'create'
                        ? `Product "${formData.productName}" created successfully!`
                        : `Product "${formData.productName}" updated successfully!`;
                },
                error: (err) => {
                    return err.response?.data?.message || 'Operation failed';
                },
            }
        );
    };

    const handleDelete = async (id, productName) => {
        const confirmDelete = window.confirm(`Are you sure you want to delete "${productName}"?`);

        if (confirmDelete) {
            toast.promise(
                axios.delete(`http://localhost:5000/api/product/delete/${id}`),
                {
                    loading: 'Deleting product...',
                    success: () => {
                        fetchProducts();
                        return `Product "${productName}" deleted successfully!`;
                    },
                    error: 'Failed to delete product',
                }
            );
        }
    };

    const calculateFinalPrice = (price, discount) => {
        if (discount && discount > 0) {
            return price - (price * discount / 100);
        }
        return price;
    };

    // Stock availability check
    const getStockStatus = (stock) => {
        if (stock > 0) {
            return {
                text: 'In Stock',
                icon: CheckCircle,
                className: 'text-green-600 bg-green-50 border-green-200'
            };
        } else {
            return {
                text: 'Out of Stock',
                icon: XCircle,
                className: 'text-red-600 bg-red-50 border-red-200'
            };
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-100 p-6">
            {/* Toast Container */}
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
                {/* Header Section */}
                <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-purple-900 rounded-2xl shadow-2xl p-8 mb-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                                    <Package className="text-white" size={28} />
                                </div>
                                <h1 className="text-4xl font-bold text-white font-heading">
                                    Product Master
                                </h1>
                            </div>
                            <p className="text-purple-200 text-lg ml-15">
                                Manage your product inventory
                            </p>
                        </div>

                        <button
                            onClick={() => handleOpenForm('create')}
                            className="bg-white text-purple-600 px-6 py-3 rounded-xl font-semibold 
                       hover:bg-purple-50 transition-all duration-300 flex items-center gap-2
                       shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                        >
                            <Plus size={20} />
                            Add New Product
                        </button>
                    </div>
                </div>

                {/* Search Section */}
                <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                    <div className="flex flex-col md:flex-row gap-4 items-center">
                        <div className="flex-1 relative w-full">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search products by name, category, or brand..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyUp={handleKeyUp}
                                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-gray-600">
                                <Tag size={20} />
                                <span className="font-medium">Total: {filteredProducts.length}</span>
                            </div>

                            <select
                                value={itemsPerPage}
                                onChange={(e) => {
                                    setItemsPerPage(Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none 
                         focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            >
                                <option value={5}>5 per page</option>
                                <option value={10}>10 per page</option>
                                <option value={25}>25 per page</option>
                                <option value={50}>50 per page</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Products Table */}
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                        </div>
                    ) : currentProducts.length === 0 ? (
                        <div className="text-center py-20">
                            <Package className="mx-auto text-gray-400 mb-4" size={64} />
                            <p className="text-gray-500 text-lg">
                                {filteredProducts.length === 0 ? 'No products found' : 'No products on this page'}
                            </p>
                            {filteredProducts.length === 0 && (
                                <button
                                    onClick={() => handleOpenForm('create')}
                                    className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
                                >
                                    Create your first product
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gradient-to-r from-purple-600 to-purple-800 text-white">
                                        <th className="px-6 py-4 text-left font-semibold">S.No</th>
                                        <th className="px-6 py-4 text-left font-semibold">Image</th>
                                        <th className="px-6 py-4 text-left font-semibold">Product Name</th>
                                        <th className="px-6 py-4 text-left font-semibold">Category</th>
                                        <th className="px-6 py-4 text-left font-semibold">Brand</th>
                                        <th className="px-6 py-4 text-left font-semibold">Price</th>
                                        <th className="px-6 py-4 text-left font-semibold">Discount</th>
                                        <th className="px-6 py-4 text-left font-semibold">Final Price</th>
                                        <th className="px-6 py-4 text-left font-semibold">Stock</th>
                                        <th className="px-6 py-4 text-left font-semibold">Availability</th>
                                        <th className="px-6 py-4 text-left font-semibold">Status</th>
                                        <th className="px-6 py-4 text-center font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentProducts.map((product, index) => {
                                        const stockStatus = getStockStatus(product.stock);
                                        const StockIcon = stockStatus.icon;

                                        return (
                                            <tr
                                                key={product._id}
                                                className="border-b border-gray-200 hover:bg-purple-50 transition-colors"
                                            >
                                                <td className="px-6 py-4 text-gray-700">{startIndex + index + 1}</td>
                                                <td className="px-6 py-4">
                                                    {product.images && product.images.length > 0 ? (
                                                        <img
                                                            src={`http://localhost:5000/${product.images[0]}`}
                                                            alt={product.productName}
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
                                                        <div>
                                                            <div className="font-medium text-gray-900">{product.productName}</div>
                                                            <div className="text-xs text-gray-500 font-mono">{product.slug}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-gray-600">
                                                    {product.category?.categoryName || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 text-gray-600">
                                                    {product.brand?.brandName || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 text-gray-900 font-semibold">
                                                    ₹{product.price}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {product.discount ? (
                                                        <span className="text-red-600 font-semibold">
                                                            {product.discount}%
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-green-600 font-bold text-lg">
                                                        ₹{product.finalPrice}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${product.stock > 10
                                                        ? 'bg-green-100 text-green-700'
                                                        : product.stock > 0
                                                            ? 'bg-yellow-100 text-yellow-700'
                                                            : 'bg-red-100 text-red-700'
                                                        }`}>
                                                        {product.stock}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 ${stockStatus.className} w-fit`}>
                                                        <StockIcon size={16} />
                                                        <span className="text-sm font-semibold">
                                                            {stockStatus.text}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${product.status === 'active'
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-red-100 text-red-700'
                                                        }`}>
                                                        {product.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            onClick={() => handleOpenForm('edit', product)}
                                                            className="p-2 bg-purple-100 text-purple-600 rounded-lg 
                                     hover:bg-purple-200 transition-colors"
                                                            title="Edit"
                                                        >
                                                            <Edit2 size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(product._id, product.productName)}
                                                            className="p-2 bg-red-100 text-red-600 rounded-lg 
                                     hover:bg-red-200 transition-colors"
                                                            title="Delete"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination Controls */}
                    {!loading && filteredProducts.length > 0 && totalPages > 1 && (
                        <div className="border-t border-gray-200 px-6 py-4">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                {/* Page Info */}
                                <div className="text-sm text-gray-600">
                                    Showing <span className="font-semibold text-purple-600">{startIndex + 1}</span> to{' '}
                                    <span className="font-semibold text-purple-600">
                                        {Math.min(endIndex, filteredProducts.length)}
                                    </span>{' '}
                                    of <span className="font-semibold text-purple-600">{filteredProducts.length}</span> products
                                </div>

                                {/* Pagination Buttons */}
                                <div className="flex items-center gap-2">
                                    {/* Previous Button */}
                                    <button
                                        onClick={goToPreviousPage}
                                        disabled={currentPage === 1}
                                        className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 
                              ${currentPage === 1
                                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                : 'bg-white border-2 border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-300'
                                            }`}
                                    >
                                        Previous
                                    </button>

                                    {/* Page Numbers */}
                                    <div className="flex gap-1">
                                        {(() => {
                                            const pages = [];
                                            const maxVisiblePages = 5;
                                            let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                                            let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

                                            if (endPage - startPage + 1 < maxVisiblePages) {
                                                startPage = Math.max(1, endPage - maxVisiblePages + 1);
                                            }

                                            // First page
                                            if (startPage > 1) {
                                                pages.push(
                                                    <button
                                                        key={1}
                                                        onClick={() => goToPage(1)}
                                                        className="w-10 h-10 rounded-lg border-2 border-purple-200 text-purple-600 
                                     hover:bg-purple-50 hover:border-purple-300 transition-all duration-200"
                                                    >
                                                        1
                                                    </button>
                                                );
                                                if (startPage > 2) {
                                                    pages.push(
                                                        <span key="ellipsis1" className="px-2 text-gray-400">
                                                            ...
                                                        </span>
                                                    );
                                                }
                                            }

                                            // Page numbers
                                            for (let i = startPage; i <= endPage; i++) {
                                                pages.push(
                                                    <button
                                                        key={i}
                                                        onClick={() => goToPage(i)}
                                                        className={`w-10 h-10 rounded-lg font-medium transition-all duration-200 
                                      ${currentPage === i
                                                                ? 'bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-lg'
                                                                : 'border-2 border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-300'
                                                            }`}
                                                    >
                                                        {i}
                                                    </button>
                                                );
                                            }

                                            // Last page
                                            if (endPage < totalPages) {
                                                if (endPage < totalPages - 1) {
                                                    pages.push(
                                                        <span key="ellipsis2" className="px-2 text-gray-400">
                                                            ...
                                                        </span>
                                                    );
                                                }
                                                pages.push(
                                                    <button
                                                        key={totalPages}
                                                        onClick={() => goToPage(totalPages)}
                                                        className="w-10 h-10 rounded-lg border-2 border-purple-200 text-purple-600 
                                     hover:bg-purple-50 hover:border-purple-300 transition-all duration-200"
                                                    >
                                                        {totalPages}
                                                    </button>
                                                );
                                            }

                                            return pages;
                                        })()}
                                    </div>

                                    {/* Next Button */}
                                    <button
                                        onClick={goToNextPage}
                                        disabled={currentPage === totalPages}
                                        className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 
                              ${currentPage === totalPages
                                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                : 'bg-white border-2 border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-300'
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

            {/* Product Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        {/* Form Header */}
                        <div className="bg-gradient-to-r from-purple-600 to-purple-800 p-6 rounded-t-2xl sticky top-0 z-10">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                        <Package className="text-white" size={24} />
                                    </div>
                                    <h2 className="text-2xl font-bold text-white">
                                        {formMode === 'create' ? 'Create New Product' : 'Edit Product'}
                                    </h2>
                                </div>
                                <button
                                    onClick={handleCloseForm}
                                    className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                        </div>

                        {/* Form Body */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                {/* Product Name */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Product Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="productName"
                                        value={formData.productName}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="Enter product name"
                                        required
                                    />
                                </div>

                                {/* Category */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Category <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        required
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map((cat) => (
                                            <option key={cat._id} value={cat._id}>
                                                {cat.categoryName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Brand */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Brand <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        name="brand"
                                        value={formData.brand}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        required
                                    >
                                        <option value="">Select Brand</option>
                                        {brands.map((brand) => (
                                            <option key={brand._id} value={brand._id}>
                                                {brand.brandName}
                                            </option>
                                        ))}
                                    </select>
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

                                {/* Discount */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Discount (%)
                                    </label>
                                    <input
                                        type="number"
                                        name="discount"
                                        value={formData.discount}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="0"
                                        min="0"
                                        max="100"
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
                                    <p className="text-xs text-gray-500 mt-1">
                                        {formData.stock > 0 ? '✓ Product will be shown as "In Stock"' : '⚠ Product will be shown as "Out of Stock"'}
                                    </p>
                                </div>

                                {/* Final Price Preview */}
                                {formData.price && (
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Final Price
                                        </label>
                                        <div className="w-full px-4 py-3 bg-green-50 border-2 border-green-300 rounded-lg 
                                  text-green-700 font-bold text-xl">
                                            ₹{calculateFinalPrice(parseFloat(formData.price), parseFloat(formData.discount || 0)).toFixed(2)}
                                        </div>
                                    </div>
                                )}

                                {/* Description */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                             focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="Enter product description"
                                        rows="4"
                                    />
                                </div>

                                {/* Images */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Product Images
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
                                        <div className="mt-4 grid grid-cols-4 gap-4">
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
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Status
                                    </label>
                                    <div className="flex gap-4">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="status"
                                                value="active"
                                                checked={formData.status === 'active'}
                                                onChange={handleInputChange}
                                                className="w-4 h-4 text-purple-600"
                                            />
                                            <span className="text-gray-700">Active</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="status"
                                                value="inactive"
                                                checked={formData.status === 'inactive'}
                                                onChange={handleInputChange}
                                                className="w-4 h-4 text-purple-600"
                                            />
                                            <span className="text-gray-700">Inactive</span>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="flex gap-4 pt-4 border-t">
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-purple-600 to-purple-800 text-white 
                           px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all 
                           flex items-center justify-center gap-2"
                                >
                                    <Save size={20} />
                                    {formMode === 'create' ? 'Create Product' : 'Update Product'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCloseForm}
                                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg 
                           font-semibold hover:bg-gray-50 transition-colors"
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

export default ProductTable;