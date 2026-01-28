import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, X, Save, FolderTree, Tag } from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const CategoryTable = () => {
    const [categories, setCategories] = useState([]);
    const [filteredCategories, setFilteredCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [formMode, setFormMode] = useState('create'); // 'create' or 'edit'
    const [selectedCategory, setSelectedCategory] = useState(null);

    const [formData, setFormData] = useState({
        categoryName: '',
        parentCategory: '',
        status: 'active',
    });

    // Fetch categories
    useEffect(() => {
        fetchCategories();
    }, []);


    const handleKeyUp = async (e) => {
        if (e.key === 'Enter') {
            fetchCategories()
        }
    }
    const fetchCategories = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('http://localhost:5000/api/category', {
                params: {
                    search: searchTerm,
                }
            });
            if (data.success) {
                setCategories(data.data);
                setFilteredCategories(data.data);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            toast.error('Failed to fetch categories');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenForm = (mode, category = null) => {
        setFormMode(mode);
        setSelectedCategory(category);

        if (mode === 'edit' && category) {
            setFormData({
                categoryName: category.categoryName,
                parentCategory: category.parentCategory?._id || '',
                status: category.status,
            });
        } else {
            setFormData({
                categoryName: '',
                parentCategory: '',
                status: 'active',
            });
        }

        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setFormData({
            categoryName: '',
            parentCategory: '',
            status: 'active',
        });
        setSelectedCategory(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (formMode === 'create') {
                const { data } = await axios.post('http://localhost:5000/api/category/create', formData);
                if (data.success) {
                    toast.success('Category created successfully!');
                    fetchCategories();
                    handleCloseForm();
                }
            } else {
                const { data } = await axios.put(
                    `http://localhost:5000/api/category/update/${selectedCategory._id}`,
                    formData
                );
                if (data.success) {
                    toast.success('Category updated successfully!');
                    fetchCategories();
                    handleCloseForm();
                }
            }
        } catch (error) {
            console.error('Error saving category:', error);
            toast.error(error.response?.data?.message || 'Failed to save category');
        }
    };

    const handleDelete = async (id, categoryName) => {
        const confirmDelete = window.confirm(`Are you sure you want to delete "${categoryName}"?`);

        if (confirmDelete) {
            toast.promise(
                axios.delete(`http://localhost:5000/api/category/delete/${id}`),
                {
                    loading: 'Deleting category...',
                    success: () => {
                        fetchCategories();
                        return `Category "${categoryName}" deleted successfully!`;
                    },
                    error: 'Failed to delete category',
                }
            );
        }
    };
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    return (

        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-100 p-6">
            <Toaster
                position="top-right"
                reverseOrder={false}
                toastOptions={{
                    // Default options
                    duration: 3000,
                    style: {
                        background: '#fff',
                        color: '#363636',
                        fontWeight: '500',
                        borderRadius: '12px',
                        padding: '16px',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                    },
                    // Success style
                    success: {
                        duration: 3000,
                        iconTheme: {
                            primary: '#10b981',
                            secondary: '#fff',
                        },
                        style: {
                            border: '2px solid #10b981',
                        },
                    },
                    // Error style
                    error: {
                        duration: 4000,
                        iconTheme: {
                            primary: '#ef4444',
                            secondary: '#fff',
                        },
                        style: {
                            border: '2px solid #ef4444',
                        },
                    },
                    // Loading style
                    loading: {
                        iconTheme: {
                            primary: '#a855f7',
                            secondary: '#fff',
                        },
                        style: {
                            border: '2px solid #a855f7',
                        },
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
                                    <FolderTree className="text-white" size={28} />
                                </div>
                                <h1 className="text-4xl font-bold text-white font-heading">
                                    Category Master
                                </h1>
                            </div>
                            <p className="text-purple-200 text-lg ml-15">
                                Manage product categories and hierarchies
                            </p>
                        </div>

                        <button
                            onClick={() => handleOpenForm('create')}
                            className="bg-white text-purple-600 px-6 py-3 rounded-xl font-semibold 
                       hover:bg-purple-50 transition-all duration-300 flex items-center gap-2
                       shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                        >
                            <Plus size={20} />
                            Add New Category
                        </button>
                    </div>
                </div>

                {/* Search & Filter Section */}
                <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search categories by name or slug..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyUp={handleKeyUp}
                                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent
                         transition-all duration-200"
                            />
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                            <Tag size={20} />
                            <span className="font-medium">Total: {filteredCategories.length}</span>
                        </div>
                    </div>
                </div>

                {/* Categories Table */}
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                        </div>
                    ) : filteredCategories.length === 0 ? (
                        <div className="text-center py-20">
                            <FolderTree className="mx-auto text-gray-400 mb-4" size={64} />
                            <p className="text-gray-500 text-lg">No categories found</p>
                            <button
                                onClick={() => handleOpenForm('create')}
                                className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
                            >
                                Create your first category
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gradient-to-r from-purple-600 to-purple-800 text-white">
                                        <th className="px-6 py-4 text-left font-semibold">S.No</th>
                                        <th className="px-6 py-4 text-left font-semibold">Category Name</th>
                                        <th className="px-6 py-4 text-left font-semibold">Slug</th>
                                        <th className="px-6 py-4 text-left font-semibold">Parent Category</th>
                                        <th className="px-6 py-4 text-left font-semibold">Status</th>
                                        <th className="px-6 py-4 text-left font-semibold">Created At</th>
                                        <th className="px-6 py-4 text-center font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCategories.map((category, index) => (
                                        <tr
                                            key={category._id}
                                            className="border-b border-gray-200 hover:bg-purple-50 transition-colors"
                                        >
                                            <td className="px-6 py-4 text-gray-700">{index + 1}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Tag size={18} className="text-purple-600" />
                                                    <span className="font-medium text-gray-900">{category.categoryName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 font-mono text-sm">
                                                {category.slug}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {category.parentCategory?.categoryName || (
                                                    <span className="text-gray-400 italic">None</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold ${category.status === 'active'
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-red-100 text-red-700'
                                                        }`}
                                                >
                                                    {category.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 font-mono text-sm">
                                                {new Date(category.createdAt).toLocaleDateString()}
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => handleOpenForm('edit', category)}
                                                        className="p-2 bg-purple-100 text-purple-600 rounded-lg 
                                     hover:bg-purple-200 transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit2 size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(category._id, category.categoryName)}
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
                </div>
            </div>

            {/* Category Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
                        {/* Form Header */}
                        <div className="bg-gradient-to-r from-purple-600 to-purple-800 p-6 rounded-t-2xl">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                        <FolderTree className="text-white" size={24} />
                                    </div>
                                    <h2 className="text-2xl font-bold text-white">
                                        {formMode === 'create' ? 'Create New Category' : 'Edit Category'}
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
                            {/* Category Name */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Category Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="categoryName"
                                    value={formData.categoryName}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                           focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent
                           transition-all duration-200"
                                    placeholder="Enter category name"
                                    required
                                />
                            </div>

                            {/* Parent Category */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Parent Category
                                </label>
                                <select
                                    name="parentCategory"
                                    value={formData.parentCategory}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                           focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent
                           transition-all duration-200"
                                >
                                    <option value="">None (Root Category)</option>
                                    {categories
                                        .filter(cat => cat._id !== selectedCategory?._id)
                                        .map(cat => (
                                            <option key={cat._id} value={cat._id}>
                                                {cat.categoryName}
                                            </option>
                                        ))}
                                </select>
                                <p className="text-xs text-gray-500 mt-1">
                                    Leave empty to create a root category
                                </p>
                            </div>

                            {/* Status */}
                            <div>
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
                                            className="w-4 h-4 text-purple-600 focus:ring-purple-500"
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
                                            className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                                        />
                                        <span className="text-gray-700">Inactive</span>
                                    </label>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-purple-600 to-purple-800 text-white 
                           px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all 
                           duration-300 flex items-center justify-center gap-2"
                                >
                                    <Save size={20} />
                                    {formMode === 'create' ? 'Create Category' : 'Update Category'}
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

export default CategoryTable;