import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, X, Save, Ruler, Tag } from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const SizeTable = () => {
  const [sizes, setSizes] = useState([]);
  const [filteredSizes, setFilteredSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [selectedSize, setSelectedSize] = useState(null);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  const [formData, setFormData] = useState({
    sizeName: '',
    displayOrder: 0,
    status: 'active',
  });

  useEffect(() => {
    fetchSizes();
  }, []);

  useEffect(() => {
    const filtered = sizes.filter(size =>
      size.sizeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      size.slug.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredSizes(filtered);
    setCurrentPage(1);
  }, [searchTerm, sizes]);

  const totalPages = Math.ceil(filteredSizes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentSizes = filteredSizes.slice(startIndex, endIndex);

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

  const fetchSizes = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('http://localhost:5000/api/size');
      if (data.success) {
        setSizes(data.data);
        setFilteredSizes(data.data);
      }
    } catch (error) {
      console.error('Error fetching sizes:', error);
      toast.error('Failed to fetch sizes');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = (mode, size = null) => {
    setFormMode(mode);
    setSelectedSize(size);
    
    if (mode === 'edit' && size) {
      setFormData({
        sizeName: size.sizeName,
        displayOrder: size.displayOrder,
        status: size.status,
      });
    } else {
      setFormData({
        sizeName: '',
        displayOrder: 0,
        status: 'active',
      });
    }
    
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setFormData({
      sizeName: '',
      displayOrder: 0,
      status: 'active',
    });
    setSelectedSize(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const submitPromise = formMode === 'create'
      ? axios.post('http://localhost:5000/api/size', formData)
      : axios.put(`http://localhost:5000/api/size/${selectedSize._id}`, formData);

    toast.promise(
      submitPromise,
      {
        loading: formMode === 'create' ? 'Creating size...' : 'Updating size...',
        success: () => {
          fetchSizes();
          handleCloseForm();
          return formMode === 'create' 
            ? `Size "${formData.sizeName}" created successfully!` 
            : `Size "${formData.sizeName}" updated successfully!`;
        },
        error: (err) => {
          return err.response?.data?.message || 'Operation failed';
        },
      }
    );
  };

  const handleDelete = async (id, sizeName) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${sizeName}"?`);
    
    if (confirmDelete) {
      toast.promise(
        axios.delete(`http://localhost:5000/api/size/${id}`),
        {
          loading: 'Deleting size...',
          success: () => {
            fetchSizes();
            return `Size "${sizeName}" deleted successfully!`;
          },
          error: 'Failed to delete size',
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
        <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-purple-900 rounded-2xl shadow-2xl p-8 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <Ruler className="text-white" size={28} />
                </div>
                <h1 className="text-4xl font-bold text-white font-heading">
                  Size Master
                </h1>
              </div>
              <p className="text-purple-200 text-lg ml-15">
                Manage product sizes
              </p>
            </div>

            <button
              onClick={() => handleOpenForm('create')}
              className="bg-white text-purple-600 px-6 py-3 rounded-xl font-semibold 
                       hover:bg-purple-50 transition-all duration-300 flex items-center gap-2
                       shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              <Plus size={20} />
              Add New Size
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search sizes by name or slug..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-gray-600">
                <Tag size={20} />
                <span className="font-medium">Total: {filteredSizes.length}</span>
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
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
          ) : currentSizes.length === 0 ? (
            <div className="text-center py-20">
              <Ruler className="mx-auto text-gray-400 mb-4" size={64} />
              <p className="text-gray-500 text-lg">No sizes found</p>
              <button
                onClick={() => handleOpenForm('create')}
                className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
              >
                Create your first size
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-purple-600 to-purple-800 text-white">
                    <th className="px-6 py-4 text-left font-semibold">S.No</th>
                    <th className="px-6 py-4 text-left font-semibold">Size Name</th>
                    <th className="px-6 py-4 text-left font-semibold">Slug</th>
                    <th className="px-6 py-4 text-left font-semibold">Display Order</th>
                    <th className="px-6 py-4 text-left font-semibold">Status</th>
                    <th className="px-6 py-4 text-center font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentSizes.map((size, index) => (
                    <tr
                      key={size._id}
                      className="border-b border-gray-200 hover:bg-purple-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-gray-700">{startIndex + index + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Ruler size={18} className="text-purple-600" />
                          <span className="font-medium text-gray-900">{size.sizeName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-mono text-sm">{size.slug}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                          {size.displayOrder}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            size.status === 'active'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {size.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenForm('edit', size)}
                            className="p-2 bg-purple-100 text-purple-600 rounded-lg 
                                     hover:bg-purple-200 transition-colors"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(size._id, size.sizeName)}
                            className="p-2 bg-red-100 text-red-600 rounded-lg 
                                     hover:bg-red-200 transition-colors"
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

          {!loading && filteredSizes.length > 0 && totalPages > 1 && (
            <div className="border-t border-gray-200 px-6 py-4">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="text-sm text-gray-600">
                  Showing <span className="font-semibold text-purple-600">{startIndex + 1}</span> to{' '}
                  <span className="font-semibold text-purple-600">{Math.min(endIndex, filteredSizes.length)}</span> of{' '}
                  <span className="font-semibold text-purple-600">{filteredSizes.length}</span> sizes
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
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((page) => (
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
                    ))}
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

      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full animate-scale-in">
            <div className="bg-gradient-to-r from-purple-600 to-purple-800 p-6 rounded-t-2xl">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Ruler className="text-white" size={24} />
                  </div>
                  <h2 className="text-2xl font-bold text-white">
                    {formMode === 'create' ? 'Create New Size' : 'Edit Size'}
                  </h2>
                </div>
                <button onClick={handleCloseForm} className="text-white hover:bg-white/20 p-2 rounded-lg">
                  <X size={24} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Size Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="sizeName"
                  value={formData.sizeName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter size name (e.g., XL, 2XL)"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Display Order
                </label>
                <input
                  type="number"
                  name="displayOrder"
                  value={formData.displayOrder}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="0"
                />
                <p className="text-xs text-gray-500 mt-1">Lower numbers appear first (e.g., XS=1, S=2, M=3)</p>
              </div>

              <div>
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

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-600 to-purple-800 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Save size={20} />
                  {formMode === 'create' ? 'Create Size' : 'Update Size'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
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

export default SizeTable;