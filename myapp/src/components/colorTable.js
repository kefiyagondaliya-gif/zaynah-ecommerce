import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, X, Save, Palette, Tag } from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const ColorTable = () => {
  const [colors, setColors] = useState([]);
  const [filteredColors, setFilteredColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [selectedColor, setSelectedColor] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [formData, setFormData] = useState({
    colorName: '',
    colorCode: '#000000',
    status: 'active',
  });

  // Fetch colors
  useEffect(() => {
    fetchColors();
  }, []);

  // Filter colors based on search
  useEffect(() => {
    const filtered = colors.filter(color =>
      color.colorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      color.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
      color.colorCode.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredColors(filtered);
    setCurrentPage(1);
  }, [searchTerm, colors]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredColors.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentColors = filteredColors.slice(startIndex, endIndex);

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

  const fetchColors = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('http://localhost:5000/api/color', {
        params: {
          search: searchTerm,
        }
      });
      if (data.success) {
        setColors(data.data);
        setFilteredColors(data.data);
      }
    } catch (error) {
      console.error('Error fetching colors:', error);
      toast.error('Failed to fetch colors');
    } finally {
      setLoading(false);
    }
  };
  const handleKeyUp = async (e) => {
    if (e.key === 'Enter') {
      fetchColors();
    }
  }
  const handleOpenForm = (mode, color = null) => {
    setFormMode(mode);
    setSelectedColor(color);

    if (mode === 'edit' && color) {
      setFormData({
        colorName: color.colorName,
        colorCode: color.colorCode,
        status: color.status,
      });
    } else {
      setFormData({
        colorName: '',
        colorCode: '#000000',
        status: 'active',
      });
    }

    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setFormData({
      colorName: '',
      colorCode: '#000000',
      status: 'active',
    });
    setSelectedColor(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const submitPromise = formMode === 'create'
      ? axios.post('http://localhost:5000/api/color', formData)
      : axios.put(`http://localhost:5000/api/color/${selectedColor._id}`, formData);

    toast.promise(
      submitPromise,
      {
        loading: formMode === 'create' ? 'Creating color...' : 'Updating color...',
        success: () => {
          fetchColors();
          handleCloseForm();
          return formMode === 'create'
            ? `Color "${formData.colorName}" created successfully!`
            : `Color "${formData.colorName}" updated successfully!`;
        },
        error: (err) => {
          return err.response?.data?.message || 'Operation failed';
        },
      }
    );
  };

  const handleDelete = async (id, colorName) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${colorName}"?`);

    if (confirmDelete) {
      toast.promise(
        axios.delete(`http://localhost:5000/api/color/${id}`),
        {
          loading: 'Deleting color...',
          success: () => {
            fetchColors();
            return `Color "${colorName}" deleted successfully!`;
          },
          error: 'Failed to delete color',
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
                  <Palette className="text-white" size={28} />
                </div>
                <h1 className="text-4xl font-bold text-white font-heading">
                  Color Master
                </h1>
              </div>
              <p className="text-purple-200 text-lg ml-15">
                Manage product colors
              </p>
            </div>

            <button
              onClick={() => handleOpenForm('create')}
              className="bg-white text-purple-600 px-6 py-3 rounded-xl font-semibold 
                       hover:bg-purple-50 transition-all duration-300 flex items-center gap-2
                       shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              <Plus size={20} />
              Add New Color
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
                placeholder="Search colors by name, code, or slug..."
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
                <span className="font-medium">Total: {filteredColors.length}</span>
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

        {/* Colors Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
          ) : currentColors.length === 0 ? (
            <div className="text-center py-20">
              <Palette className="mx-auto text-gray-400 mb-4" size={64} />
              <p className="text-gray-500 text-lg">
                {filteredColors.length === 0 ? 'No colors found' : 'No colors on this page'}
              </p>
              {filteredColors.length === 0 && (
                <button
                  onClick={() => handleOpenForm('create')}
                  className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
                >
                  Create your first color
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-purple-600 to-purple-800 text-white">
                    <th className="px-6 py-4 text-left font-semibold">S.No</th>
                    <th className="px-6 py-4 text-left font-semibold">Color Preview</th>
                    <th className="px-6 py-4 text-left font-semibold">Color Name</th>
                    <th className="px-6 py-4 text-left font-semibold">Color Code</th>
                    <th className="px-6 py-4 text-left font-semibold">Slug</th>
                    <th className="px-6 py-4 text-left font-semibold">Status</th>
                    <th className="px-6 py-4 text-center font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentColors.map((color, index) => (
                    <tr
                      key={color._id}
                      className="border-b border-gray-200 hover:bg-purple-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-gray-700">
                        {startIndex + index + 1}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-12 h-12 rounded-lg border-2 border-gray-300 shadow-sm"
                            style={{ backgroundColor: color.colorCode }}
                            title={color.colorCode}
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Palette size={18} className="text-purple-600" />
                          <span className="font-medium text-gray-900">{color.colorName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-mono text-sm font-semibold">
                        {color.colorCode}
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-mono text-sm">
                        {color.slug}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${color.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                            }`}
                        >
                          {color.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenForm('edit', color)}
                            className="p-2 bg-purple-100 text-purple-600 rounded-lg 
                                     hover:bg-purple-200 transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(color._id, color.colorName)}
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

          {/* Pagination Controls */}
          {!loading && filteredColors.length > 0 && totalPages > 1 && (
            <div className="border-t border-gray-200 px-6 py-4">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="text-sm text-gray-600">
                  Showing <span className="font-semibold text-purple-600">{startIndex + 1}</span> to{' '}
                  <span className="font-semibold text-purple-600">
                    {Math.min(endIndex, filteredColors.length)}
                  </span>{' '}
                  of <span className="font-semibold text-purple-600">{filteredColors.length}</span> colors
                </div>

                <div className="flex items-center gap-2">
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

                  <div className="flex gap-1">
                    {(() => {
                      const pages = [];
                      const maxVisiblePages = 5;
                      let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                      let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

                      if (endPage - startPage + 1 < maxVisiblePages) {
                        startPage = Math.max(1, endPage - maxVisiblePages + 1);
                      }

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

      {/* Color Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="bg-gradient-to-r from-purple-600 to-purple-800 p-6 rounded-t-2xl">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Palette className="text-white" size={24} />
                  </div>
                  <h2 className="text-2xl font-bold text-white">
                    {formMode === 'create' ? 'Create New Color' : 'Edit Color'}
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

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Color Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Color Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="colorName"
                  value={formData.colorName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                           focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter color name (e.g., Royal Blue)"
                  required
                />
              </div>

              {/* Color Code */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Color Code <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                  <input
                    type="color"
                    name="colorCode"
                    value={formData.colorCode}
                    onChange={handleInputChange}
                    className="w-20 h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                    required
                  />
                  <input
                    type="text"
                    name="colorCode"
                    value={formData.colorCode}
                    onChange={handleInputChange}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg font-mono
                           focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="#000000"
                    pattern="^#[0-9A-Fa-f]{6}$"
                    required
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Choose a color or enter hex code (e.g., #FF5733)
                </p>
              </div>

              {/* Color Preview */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Color Preview
                </label>
                <div className="flex items-center gap-4 p-4 border border-gray-300 rounded-lg bg-gray-50">
                  <div
                    className="w-24 h-24 rounded-xl border-2 border-gray-300 shadow-lg"
                    style={{ backgroundColor: formData.colorCode }}
                  />
                  <div>
                    <p className="font-semibold text-gray-900">{formData.colorName || 'Color Name'}</p>
                    <p className="text-sm text-gray-600 font-mono">{formData.colorCode}</p>
                  </div>
                </div>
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
                  {formMode === 'create' ? 'Create Color' : 'Update Color'}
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

export default ColorTable;