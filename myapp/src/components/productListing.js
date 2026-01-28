import React, { useState, useEffect } from 'react';
import {
  Search,
  SlidersHorizontal,
  Grid3x3,
  List,
  X,
  ChevronDown,
  ChevronRight,
  Star,
  ShoppingBag,
  Eye,
  Heart,
  ArrowUpDown,
  Filter
} from 'lucide-react';
import axios from 'axios';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';

const ProductListing = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [variants, setVariants] = useState([]);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [sortBy, setSortBy] = useState('newest');

  // UI states
  const [showFilters, setShowFilters] = useState(false); // Default false for mobile
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    fetchData();
    const category = searchParams.get('category');
    const brand = searchParams.get('brand');
    const sort = searchParams.get('sort');
    if (category) setSelectedCategories([category]);
    if (brand) setSelectedBrands([brand]);
    if (sort) setSortBy(sort);
  }, []);

  useEffect(() => {
    applyFilters();
  }, [
    products,
    searchTerm,
    selectedCategories,
    selectedBrands,
    selectedColors,
    selectedSizes,
    priceRange,
    sortBy
  ]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes, brandsRes, colorsRes, sizesRes, variantsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/product'),
        axios.get('http://localhost:5000/api/category'),
        axios.get('http://localhost:5000/api/brand'),
        axios.get('http://localhost:5000/api/color'),
        axios.get('http://localhost:5000/api/size'),
        axios.get('http://localhost:5000/api/variant')
      ]);

      setVariants(variantsRes.data.success ? variantsRes.data.data : []);
      const allProducts = productsRes.data.success ? productsRes.data.data : [];
      const activeProducts = allProducts.filter(p => p.status === 'active');
      setProducts(activeProducts);
      setCategories(categoriesRes.data.success ? categoriesRes.data.data.filter(c => c.status === 'active') : []);
      setBrands(brandsRes.data.success ? brandsRes.data.data.filter(b => b.status === 'active') : []);
      setColors(colorsRes.data.success ? colorsRes.data.data.filter(c => c.status === 'active') : []);
      setSizes(sizesRes.data.success ? sizesRes.data.data.filter(s => s.status === 'active') : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const productHasMatchingVariant = (productId) => {
    return variants.some(v => {
      if (v.product?._id !== productId) return false;
      if (v.stock <= 0) return false;
      if (selectedColors.length > 0 && !selectedColors.includes(v.color?._id)) {
        return false;
      }
      if (selectedSizes.length > 0) {
        if (!v.size || !selectedSizes.includes(v.size?._id)) {
          return false;
        }
      }
      return true;
    });
  };

  const applyFilters = () => {
    let filtered = [...products];

    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategories.length > 0) {
      filtered = filtered.filter(p => selectedCategories.includes(p.category?._id));
    }

    if (selectedBrands.length > 0) {
      filtered = filtered.filter(p => selectedBrands.includes(p.brand?._id));
    }

    if (selectedColors.length > 0 || selectedSizes.length > 0) {
      filtered = filtered.filter(product => productHasMatchingVariant(product._id));
    }

    filtered = filtered.filter(p => {
      const price = p.finalPrice || p.price;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => (a.finalPrice || a.price) - (b.finalPrice || b.price));
        break;
      case 'price-high':
        filtered.sort((a, b) => (b.finalPrice || b.price) - (a.finalPrice || a.price));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'popular':
        filtered.sort((a, b) => (b.stock || 0) - (a.stock || 0));
        break;
      default:
        break;
    }

    setFilteredProducts(filtered);
    setCurrentPage(1);
  };

  const toggleCategory = (categoryId) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId) ? prev.filter(id => id !== categoryId) : [...prev, categoryId]
    );
  };

  const toggleBrand = (brandId) => {
    setSelectedBrands(prev =>
      prev.includes(brandId) ? prev.filter(id => id !== brandId) : [...prev, brandId]
    );
  };

  const toggleColor = (colorId) => {
    setSelectedColors(prev =>
      prev.includes(colorId) ? prev.filter(id => id !== colorId) : [...prev, colorId]
    );
  };

  const toggleSize = (sizeId) => {
    setSelectedSizes(prev =>
      prev.includes(sizeId) ? prev.filter(id => id !== sizeId) : [...prev, sizeId]
    );
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSelectedColors([]);
    setSelectedSizes([]);
    setPriceRange([0, 100000]);
    setSortBy('newest');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ProductCard = ({ product, view = 'grid' }) => {
    const [isHovered, setIsHovered] = useState(false);
    const discount = product.discount || 0;
    const finalPrice = product.finalPrice || product.price;
    const hasDiscount = discount > 0;

    if (view === 'list') {
      return (
        <Link
          to={`/products/${product.slug}`}
          className="group bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
            {/* Image */}
            <div className="relative w-full sm:w-64 h-48 sm:h-64 overflow-hidden bg-gray-100 flex-shrink-0">
              <img
                src={product.images && product.images.length > 0
                  ? `http://localhost:5000/${product.images[0]}`
                  : 'https://via.placeholder.com/400?text=No+Image'
                }
                alt={product.productName}
                className="w-full h-full object-cover"
              />
              {hasDiscount && (
                <div className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-red-500 text-white px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold">
                  {discount}% OFF
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2 text-xs sm:text-sm">
                  {product.category?.categoryName && (
                    <span className="bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full font-semibold">
                      {product.category.categoryName}
                    </span>
                  )}
                  {product.brand?.brandName && (
                    <span className="text-gray-500">• {product.brand.brandName}</span>
                  )}
                </div>
                
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
                  {product.productName}
                </h3>

                {product.description && (
                  <p className="text-gray-600 text-xs sm:text-sm line-clamp-2 mb-4 hidden sm:block">
                    {product.description}
                  </p>
                )}

                <div className="flex items-center gap-2 mb-3 sm:mb-4">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={14} className="text-yellow-500 sm:w-4 sm:h-4" fill="currentColor" />
                    ))}
                  </div>
                  <span className="text-gray-600 text-xs sm:text-sm">(4.0)</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-purple-600">
                    {formatPrice(finalPrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm sm:text-base text-gray-400 line-through">
                      {formatPrice(product.price)}
                    </span>
                  )}
                </div>
                <button className="bg-purple-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold hover:bg-purple-700 transition-colors text-sm sm:text-base">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </Link>
      );
    }

    // Grid view
    return (
      <Link
        to={`/products/${product.slug}`}
        className="group bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative h-48 sm:h-56 lg:h-72 overflow-hidden bg-gray-100">
          <img
            src={product.images && product.images.length > 0
              ? `http://localhost:5000/${product.images[0]}`
              : 'https://via.placeholder.com/400?text=No+Image'
            }
            alt={product.productName}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          {hasDiscount && (
            <div className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-red-500 text-white px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-lg">
              {discount}% OFF
            </div>
          )}
          {new Date() - new Date(product.createdAt) < 7 * 24 * 60 * 60 * 1000 && (
            <div className="absolute top-2 sm:top-3 left-2 sm:left-3 bg-green-500 text-white px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-lg">
              NEW
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4 lg:p-6">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2 text-xs sm:text-sm">
            {product.category?.categoryName && (
              <span className="bg-purple-100 text-purple-600 px-1.5 sm:px-2 py-0.5 rounded-full font-semibold">
                {product.category.categoryName}
              </span>
            )}
            {product.brand?.brandName && (
              <span className="text-gray-500">• {product.brand.brandName}</span>
            )}
          </div>

          <h3 className="font-bold text-gray-900 mb-2 sm:mb-3 line-clamp-2 group-hover:text-purple-600 transition-colors text-sm sm:text-base lg:text-lg min-h-[2.5rem] sm:min-h-[3rem]">
            {product.productName}
          </h3>

          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg sm:text-xl lg:text-2xl font-bold text-purple-600">
              {formatPrice(finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs sm:text-sm text-gray-400 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={14} className="text-yellow-500 sm:w-4 sm:h-4" fill="currentColor" />
              ))}
              <span className="text-gray-600 text-xs sm:text-sm ml-1">(4.0)</span>
            </div>
            <span className="text-green-600 text-xs sm:text-sm font-semibold">In Stock</span>
          </div>

          <button className="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold hover:shadow-xl transition-all text-sm sm:text-base">
            Add to Cart
          </button>
        </div>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-50">
      {/* Breadcrumbs - Hidden on mobile */}
      <div className="bg-white border-b hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
            <Link to="/" className="hover:text-purple-600">Home</Link>
            <ChevronRight size={16} />
            <span className="text-gray-900 font-semibold">Products</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        {/* Search & Controls */}
        <div className="mb-4 sm:mb-6 space-y-3 sm:space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 border-2 border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
            />
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 min-w-[140px] px-3 sm:px-4 py-2 sm:py-3 border-2 border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-semibold text-sm sm:text-base"
            >
              <option value="newest">Newest First</option>
              <option value="popular">Most Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>

            {/* View Toggle - Hidden on mobile */}
            <div className="hidden sm:flex items-center gap-2 bg-gray-100 rounded-lg sm:rounded-xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-white text-purple-600 shadow-md' : 'text-gray-600 hover:text-purple-600'
                }`}
              >
                <Grid3x3 size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-white text-purple-600 shadow-md' : 'text-gray-600 hover:text-purple-600'
                }`}
              >
                <List size={20} />
              </button>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="bg-purple-600 text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold flex items-center gap-2 text-sm sm:text-base"
            >
              <Filter size={18} className="sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Filters</span>
              {(selectedCategories.length + selectedBrands.length + selectedColors.length + selectedSizes.length > 0) && (
                <span className="bg-white text-purple-600 rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center text-xs font-bold">
                  {selectedCategories.length + selectedBrands.length + selectedColors.length + selectedSizes.length}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex gap-6 lg:gap-8">
          {/* Filters Sidebar - Mobile Overlay / Desktop Sidebar */}
          <div
            className={`
              fixed lg:sticky top-0 left-0 h-screen lg:h-auto w-full sm:w-80 lg:w-72 xl:w-80 
              bg-white lg:bg-transparent z-50 lg:z-auto
              transition-transform duration-300 ease-in-out
              ${showFilters ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
              overflow-y-auto
            `}
          >
            {/* Mobile Overlay Background */}
            {showFilters && (
              <div
                className="fixed inset-0 bg-black/50 lg:hidden"
                onClick={() => setShowFilters(false)}
              />
            )}

            {/* Filter Content */}
            <div className="relative bg-white lg:bg-transparent rounded-none lg:rounded-2xl shadow-2xl lg:shadow-lg p-4 sm:p-6 h-full lg:h-auto overflow-y-auto">
              {/* Filter Header */}
              <div className="flex items-center justify-between mb-4 sm:mb-6 sticky top-0 bg-white lg:static z-10 pb-4 border-b lg:border-0">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <SlidersHorizontal size={24} />
                  Filters
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={clearAllFilters}
                    className="text-purple-600 font-semibold hover:text-purple-700 text-sm sm:text-base"
                  >
                    Clear All
                  </button>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Categories */}
              <div className="mb-4 sm:mb-6">
                <h3 className="font-bold text-gray-900 mb-3 text-base sm:text-lg">Categories</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {categories.map((category) => (
                    <label key={category._id} className="flex items-center gap-2 sm:gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(category._id)}
                        onChange={() => toggleCategory(category._id)}
                        className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                      />
                      <span className="text-gray-700 text-sm sm:text-base">{category.categoryName}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Brands */}
              <div className="mb-4 sm:mb-6">
                <h3 className="font-bold text-gray-900 mb-3 text-base sm:text-lg">Brands</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {brands.map((brand) => (
                    <label key={brand._id} className="flex items-center gap-2 sm:gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(brand._id)}
                        onChange={() => toggleBrand(brand._id)}
                        className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                      />
                      <span className="text-gray-700 text-sm sm:text-base">{brand.brandName}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Colors */}
              {colors.length > 0 && (
                <div className="mb-4 sm:mb-6">
                  <h3 className="font-bold text-gray-900 mb-3 text-base sm:text-lg">Colors</h3>
                  <div className="flex flex-wrap gap-2 sm:gap-3">
                    {colors.map((color) => (
                      <button
                        key={color._id}
                        onClick={() => toggleColor(color._id)}
                        className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 transition-all ${
                          selectedColors.includes(color._id)
                            ? 'border-purple-600 ring-2 sm:ring-4 ring-purple-200'
                            : 'border-gray-300 hover:border-purple-400'
                        }`}
                        style={{ backgroundColor: color.colorCode }}
                        title={color.colorName}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {sizes.length > 0 && (
                <div className="mb-4 sm:mb-6">
                  <h3 className="font-bold text-gray-900 mb-3 text-base sm:text-lg">Sizes</h3>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((size) => (
                      <button
                        key={size._id}
                        onClick={() => toggleSize(size._id)}
                        className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border-2 font-semibold transition-all text-sm sm:text-base ${
                          selectedSizes.includes(size._id)
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
                        }`}
                      >
                        {size.sizeName}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Range */}
              <div className="mb-4 sm:mb-6">
                <h3 className="font-bold text-gray-900 mb-3 text-base sm:text-lg">Price Range</h3>
                <input
                  type="range"
                  min="0"
                  max="100000"
                  step="1000"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                  className="w-full accent-purple-600"
                />
                <div className="flex justify-between mt-2 text-sm sm:text-base">
                  <span className="text-gray-700 font-semibold">{formatPrice(priceRange[0])}</span>
                  <span className="text-gray-700 font-semibold">{formatPrice(priceRange[1])}</span>
                </div>
              </div>

              {/* Apply Filters Button - Mobile Only */}
              <button
                onClick={() => setShowFilters(false)}
                className="lg:hidden w-full bg-purple-600 text-white py-3 rounded-xl font-bold text-base hover:bg-purple-700 transition-colors sticky bottom-0"
              >
                Apply Filters
              </button>
            </div>
          </div>

          {/* Products Grid/List */}
          <div className="flex-1 min-w-0">
            {/* Results Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
                {selectedCategories.length > 0
                  ? categories.find(c => c._id === selectedCategories[0])?.categoryName
                  : 'All Products'}
              </h1>
              <p className="text-gray-600 text-sm sm:text-base">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredProducts.length)} of {filteredProducts.length} products
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden animate-pulse">
                    <div className="h-48 sm:h-56 lg:h-72 bg-gray-200"></div>
                    <div className="p-3 sm:p-4 lg:p-6">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded mb-4 w-2/3"></div>
                      <div className="h-6 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-12 sm:py-20 bg-white rounded-xl sm:rounded-2xl shadow-lg">
                <ShoppingBag className="mx-auto text-gray-400 mb-4" size={64} />
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base">
                  Clear filters to see all products
                </p>
                <button
                  onClick={clearAllFilters}
                  className="bg-purple-600 text-white px-6 sm:px-8 py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold hover:bg-purple-700 transition-colors text-sm sm:text-base"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                {/* Products */}
                <div
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8'
                      : 'space-y-4 sm:space-y-6'
                  }
                >
                  {currentProducts.map((product) => (
                    <ProductCard key={product._id} product={product} view={viewMode} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-8 sm:mt-12">
                    <button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all text-sm sm:text-base ${
                        currentPage === 1
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white border-2 border-purple-200 text-purple-600 hover:bg-purple-50'
                      }`}
                    >
                      Previous
                    </button>

                    {/* Page Numbers - Show fewer on mobile */}
                    {Array.from({ length: Math.min(totalPages, window.innerWidth < 640 ? 3 : 5) }, (_, i) => {
                      let page;
                      if (totalPages <= 5 || window.innerWidth < 640 && totalPages <= 3) {
                        page = i + 1;
                      } else {
                        // Smart pagination for many pages
                        if (currentPage <= 3) {
                          page = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          page = totalPages - (window.innerWidth < 640 ? 2 : 4) + i;
                        } else {
                          page = currentPage - (window.innerWidth < 640 ? 1 : 2) + i;
                        }
                      }

                      return (
                        <button
                          key={i}
                          onClick={() => goToPage(page)}
                          className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg font-medium transition-all text-sm sm:text-base ${
                            currentPage === page
                              ? 'bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-lg'
                              : 'bg-white border-2 border-purple-200 text-purple-600 hover:bg-purple-50'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all text-sm sm:text-base ${
                        currentPage === totalPages
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white border-2 border-purple-200 text-purple-600 hover:bg-purple-50'
                      }`}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductListing;