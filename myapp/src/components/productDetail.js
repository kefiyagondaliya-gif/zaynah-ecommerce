import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Heart,
  Share2,
  ChevronRight,
  Minus,
  Plus,
  Star,
  Check,
  Truck,
  Shield,
  RotateCcw,
  Package,
  X,
  ZoomIn,
  Menu
} from 'lucide-react';
import axios from 'axios';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { toggleWishlist, isInWishlist as checkWishlist } from './wishlistUtils.js';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Selection states
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  // UI states
  const [activeTab, setActiveTab] = useState('description');
  const [showImageModal, setShowImageModal] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    fetchProductData();
  }, [slug]);

  useEffect(() => {
    if (selectedColor) {
      findMatchingVariant();
    }
  }, [selectedColor, selectedSize]);

  useEffect(() => {
    if (product) {
      setIsWishlisted(checkWishlist(product._id));
    }

    const handleWishlistUpdate = () => {
      if (product) {
        setIsWishlisted(checkWishlist(product._id));
      }
    };

    window.addEventListener('wishlistUpdated', handleWishlistUpdate);
    return () => window.removeEventListener('wishlistUpdated', handleWishlistUpdate);
  }, [product]);

  const fetchProductData = async () => {
    try {
      setLoading(true);

      const productRes = await axios.get('http://localhost:5000/api/product');
      const products = productRes.data.success ? productRes.data.data : [];
      const foundProduct = products.find(p => p.slug === slug);

      if (!foundProduct) {
        toast.error('Product not found');
        navigate('/products');
        return;
      }

      setProduct(foundProduct);

      const variantsRes = await axios.get(`http://localhost:5000/api/variant/product/${foundProduct._id}`);
      const productVariants = variantsRes.data.success ? variantsRes.data.data : [];
      setVariants(productVariants);

      const availableColors = productVariants
        .filter((v, i, arr) => arr.findIndex(t => t.color?._id === v.color?._id) === i)
        .map(v => v.color)
        .filter(Boolean);

      const availableSizes = productVariants
        .filter((v, i, arr) => arr.findIndex(t => t.size?._id === v.size?._id) === i)
        .map(v => v.size)
        .filter(Boolean)
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

      setColors(availableColors);
      setSizes(availableSizes);

      if (availableColors.length > 0) setSelectedColor(availableColors[0]._id);
      if (availableSizes.length > 0) setSelectedSize(availableSizes[0]._id);

      if (foundProduct.category?._id) {
        const allProducts = products.filter(p =>
          p.category?._id === foundProduct.category._id &&
          p._id !== foundProduct._id &&
          p.status === 'active'
        ).slice(0, 4);
        setRelatedProducts(allProducts);
      }

    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const findMatchingVariant = () => {
    if (!selectedColor) return;

    let variant;

    if (sizes.length > 0) {
      variant = variants.find(
        v =>
          v.color?._id === selectedColor &&
          v.size?._id === selectedSize
      );
    } else {
      variant = variants.find(
        v => v.color?._id === selectedColor
      );
    }

    setSelectedVariant(variant || null);
    setQuantity(1);
  };

  const handleColorSelect = (colorId) => {
    setSelectedColor(colorId);
  };

  const handleSizeSelect = (sizeId) => {
    setSelectedSize(sizeId);
  };

  const incrementQuantity = () => {
    if (selectedVariant && quantity < selectedVariant.stock) {
      setQuantity(quantity + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      toast.error(
        sizes.length > 0
          ? 'Please select color and size'
          : 'Please select color'
      );
      return;
    }

    if (quantity < 1) {
      toast.error('Please select a valid quantity');
      return;
    }

    if (quantity > selectedVariant.stock) {
      toast.error(`Only ${selectedVariant.stock} units available`);
      return;
    }

    const cartItem = {
      productId: product._id,
      productName: product.productName,
      productSlug: product.slug,
      variantId: selectedVariant._id,
      sku: selectedVariant.sku,
      color: colors.find(c => c._id === selectedColor) || null,
      size: sizes.find(s => s._id === selectedSize) || null,
      price: selectedVariant.price,
      quantity,
      image: selectedVariant.images?.[0] || product.images?.[0],
      stock: selectedVariant.stock
    };

    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');

      const existingIndex = cart.findIndex(
        item => item.variantId === cartItem.variantId
      );

      if (existingIndex > -1) {
        const newQty = cart[existingIndex].quantity + quantity;

        if (newQty > cartItem.stock) {
          toast.error(`Maximum available stock is ${cartItem.stock}`);
          return;
        }

        cart[existingIndex].quantity = newQty;
        toast.success('Cart updated successfully');
      } else {
        cart.push(cartItem);
        toast.success('Added to cart');
      }

      localStorage.setItem('cart', JSON.stringify(cart));

      const token = localStorage.getItem('token');
      if (token) {
        try {
          await axios.post(
            'http://localhost:5000/api/cart/sync',
            { items: cart },
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          );
        } catch (err) {
          console.warn('Cart saved locally, backend sync failed');
        }
      }

      window.dispatchEvent(new Event('cartUpdated'));

    } catch (error) {
      console.error('Add to cart error:', error);
      toast.error('Something went wrong. Please try again.');
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();
    setTimeout(() => {
      navigate('/cart');
    }, 500);
  };

  const handleWishlistToggle = async () => {
    if (!product) return;
    const added = await toggleWishlist(product._id);
    setIsWishlisted(added);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getDisplayImages = () => {
    if (selectedVariant?.images && selectedVariant.images.length > 0) {
      return selectedVariant.images;
    }
    return product?.images || [];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-lavender-50">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-lavender-50 px-4">
        <div className="text-center">
          <Package className="mx-auto text-gray-400 mb-4" size={64} />
          <p className="text-gray-600 text-xl">Product not found</p>
          <Link to="/products" className="text-purple-600 font-semibold mt-4 inline-block">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const displayImages = getDisplayImages();
  const displayPrice = selectedVariant?.price || product.finalPrice || product.price;
  const displayStock = selectedVariant?.stock || product.stock;
  const displaySKU = selectedVariant?.sku || 'N/A';

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-50">
      <Toaster position="top-right" />

      {/* Breadcrumbs - Hidden on mobile, visible on tablet+ */}
      <div className="bg-white border-b hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 overflow-x-auto">
            <Link to="/" className="hover:text-purple-600 whitespace-nowrap">Home</Link>
            <ChevronRight size={16} className="flex-shrink-0" />
            <Link to="/products" className="hover:text-purple-600 whitespace-nowrap">Products</Link>
            {product.category && (
              <>
                <ChevronRight size={16} className="flex-shrink-0" />
                <Link
                  to={`/products?category=${product.category._id}`}
                  className="hover:text-purple-600 whitespace-nowrap"
                >
                  {product.category.categoryName}
                </Link>
              </>
            )}
            <ChevronRight size={16} className="flex-shrink-0" />
            <span className="text-gray-900 font-semibold truncate">{product.productName}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-3 sm:space-y-4">
            {/* Main Image */}
            <div className="relative bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-lg aspect-square">
              <img
                src={displayImages.length > 0
                  ? `http://localhost:5000/${displayImages[selectedImage]}`
                  : 'https://via.placeholder.com/600?text=No+Image'
                }
                alt={product.productName}
                className="w-full h-full object-cover cursor-zoom-in"
                onClick={() => setShowImageModal(true)}
              />

              {/* Discount Badge */}
              {product.discount > 0 && (
                <div className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-red-500 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-sm sm:text-lg font-bold shadow-lg">
                  {product.discount}% OFF
                </div>
              )}

              {/* Zoom Icon */}
              <button
                onClick={() => setShowImageModal(true)}
                className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 bg-white/90 backdrop-blur-sm p-2 sm:p-3 rounded-full hover:bg-white transition-colors shadow-lg"
              >
                <ZoomIn size={18} className="text-purple-600 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Thumbnail Images */}
            {displayImages.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 sm:gap-3">
                {displayImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`relative aspect-square rounded-lg sm:rounded-xl overflow-hidden border-2 sm:border-4 transition-all ${selectedImage === index
                      ? 'border-purple-600 ring-2 ring-purple-200'
                      : 'border-gray-200 hover:border-purple-300'
                      }`}
                  >
                    <img
                      src={`http://localhost:5000/${image}`}
                      alt={`${product.productName} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-4 sm:space-y-6">
            {/* Title & Rating */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {product.category?.categoryName && (
                  <span className="bg-purple-100 text-purple-600 px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-semibold">
                    {product.category.categoryName}
                  </span>
                )}
                {product.brand?.brandName && (
                  <span className="bg-gray-100 text-gray-700 px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-semibold">
                    {product.brand.brandName}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
                {product.productName}
              </h1>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-2 sm:mb-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={16} className="text-yellow-500 sm:w-5 sm:h-5" fill="currentColor" />
                  ))}
                </div>
                <span className="text-gray-600 text-xs sm:text-sm">(4.5 - 127 reviews)</span>
              </div>

              <p className="text-gray-600 text-xs sm:text-sm">
                SKU: <span className="font-mono font-semibold">{displaySKU}</span>
              </p>
            </div>

            {/* Price */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-bold text-purple-600">
                {formatPrice(displayPrice)}
              </span>
              {product.discount > 0 && (
                <>
                  <span className="text-xl sm:text-2xl text-gray-400 line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="bg-red-100 text-red-600 px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                    Save {formatPrice(product.price - displayPrice)}
                  </span>
                </>
              )}
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-3">
              {displayStock > 0 ? (
                <div className="flex items-center gap-2 text-green-600 font-semibold text-sm sm:text-base">
                  <Check size={18} className="sm:w-5 sm:h-5" />
                  <span>In Stock ({displayStock} available)</span>
                </div>
              ) : (
                <div className="text-red-600 font-semibold text-sm sm:text-base">Out of Stock</div>
              )}
            </div>

            {/* Color Selection */}
            {colors.length > 0 && (
              <div>
                <h3 className="font-bold text-gray-900 mb-2 sm:mb-3 text-base sm:text-lg">
                  Select Color
                </h3>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  {colors.map((color) => (
                    <button
                      key={color._id}
                      onClick={() => handleColorSelect(color._id)}
                      className="relative group"
                    >
                      <div
                        className={`w-10 h-10 sm:w-14 sm:h-14 rounded-full border-2 sm:border-4 transition-all ${selectedColor === color._id
                          ? 'border-purple-600 ring-2 sm:ring-4 ring-purple-200 scale-110'
                          : 'border-gray-300 hover:border-purple-400'
                          }`}
                        style={{ backgroundColor: color.colorCode }}
                      />
                      {selectedColor === color._id && (
                        <Check
                          size={16}
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white drop-shadow-lg sm:w-5 sm:h-5"
                        />
                      )}
                      <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-semibold text-gray-600 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                        {color.colorName}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {sizes.length > 0 && (
              <div>
                <h3 className="font-bold text-gray-900 mb-2 sm:mb-3 text-base sm:text-lg">
                  Select Size
                </h3>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  {sizes.map((size) => (
                    <button
                      key={size._id}
                      onClick={() => handleSizeSelect(size._id)}
                      className={`px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl border-2 font-bold transition-all text-sm sm:text-base ${selectedSize === size._id
                        ? 'bg-purple-600 text-white border-purple-600 scale-110 shadow-lg'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
                        }`}
                    >
                      {size.sizeName}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div>
              <h3 className="font-bold text-gray-900 mb-2 sm:mb-3 text-base sm:text-lg">
                Quantity
              </h3>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <div className="flex items-center border-2 border-gray-300 rounded-lg sm:rounded-xl overflow-hidden">
                  <button
                    onClick={decrementQuantity}
                    disabled={quantity <= 1}
                    className="px-4 sm:px-6 py-2 sm:py-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Minus size={18} className="sm:w-5 sm:h-5" />
                  </button>
                  <span className="px-6 sm:px-8 py-2 sm:py-3 font-bold text-lg sm:text-xl">{quantity}</span>
                  <button
                    onClick={incrementQuantity}
                    disabled={!selectedVariant || quantity >= selectedVariant.stock}
                    className="px-4 sm:px-6 py-2 sm:py-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Plus size={18} className="sm:w-5 sm:h-5" />
                  </button>
                </div>
                {selectedVariant && (
                  <span className="text-gray-600 text-sm sm:text-base">
                    Max: {selectedVariant.stock} units
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button
                onClick={handleAddToCart}
                disabled={!selectedVariant || displayStock === 0}
                className="flex-1 bg-gradient-to-r from-purple-600 to-purple-800 text-white py-3 sm:py-4 rounded-lg sm:rounded-xl font-bold text-base sm:text-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <ShoppingCart size={20} className="sm:w-6 sm:h-6" />
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                disabled={!selectedVariant || displayStock === 0}
                className="flex-1 bg-gradient-to-r from-pink-600 to-red-600 text-white py-3 sm:py-4 rounded-lg sm:rounded-xl font-bold text-base sm:text-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>

            {/* Wishlist & Share */}
            <div className="flex gap-3 sm:gap-4">
              <button
                onClick={handleWishlistToggle}
                className={`flex-1 border-2 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-semibold transition-all flex items-center justify-center gap-2 text-sm sm:text-base ${
                  isWishlisted
                    ? 'bg-red-500 text-white border-red-500 hover:bg-red-600'
                    : 'border-purple-600 text-purple-600 hover:bg-purple-50'
                }`}
              >
                <Heart
                  size={18}
                  fill={isWishlisted ? 'currentColor' : 'none'}
                  className="transition-all sm:w-5 sm:h-5"
                />
                <span className="hidden sm:inline">{isWishlisted ? 'In Wishlist' : 'Add to Wishlist'}</span>
                <span className="sm:hidden">{isWishlisted ? 'Saved' : 'Save'}</span>
              </button>
              <button className="border-2 border-gray-300 text-gray-700 px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center gap-2">
                <Share2 size={18} className="sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-4 sm:pt-6 border-t">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Truck className="text-purple-600" size={20} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-xs sm:text-sm">Free Delivery</p>
                  <p className="text-xs text-gray-600">Orders over ₹999</p>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Shield className="text-green-600" size={20} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-xs sm:text-sm">Secure Payment</p>
                  <p className="text-xs text-gray-600">100% protected</p>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <RotateCcw className="text-blue-600" size={20} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-xs sm:text-sm">Easy Returns</p>
                  <p className="text-xs text-gray-600">30-day policy</p>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Package className="text-orange-600" size={20} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-xs sm:text-sm">Authentic</p>
                  <p className="text-xs text-gray-600">100% genuine</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="mt-8 sm:mt-16 bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden">
          {/* Tab Headers */}
          <div className="flex border-b overflow-x-auto">
            <button
              onClick={() => setActiveTab('description')}
              className={`flex-1 min-w-[120px] py-3 sm:py-4 px-4 sm:px-6 font-semibold transition-colors text-sm sm:text-base ${activeTab === 'description'
                ? 'bg-purple-600 text-white'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              Description
            </button>
            <button
              onClick={() => setActiveTab('specifications')}
              className={`flex-1 min-w-[120px] py-3 sm:py-4 px-4 sm:px-6 font-semibold transition-colors text-sm sm:text-base ${activeTab === 'specifications'
                ? 'bg-purple-600 text-white'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              Specifications
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`flex-1 min-w-[120px] py-3 sm:py-4 px-4 sm:px-6 font-semibold transition-colors text-sm sm:text-base ${activeTab === 'reviews'
                ? 'bg-purple-600 text-white'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              Reviews (127)
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-8">
            {activeTab === 'description' && (
              <div className="prose max-w-none">
                <p className="text-gray-700 text-sm sm:text-base lg:text-lg leading-relaxed">
                  {product.description || 'No description available.'}
                </p>
              </div>
            )}

            {activeTab === 'specifications' && (
              <div className="grid gap-3 sm:gap-4">
                <div className="flex justify-between py-2 sm:py-3 border-b text-sm sm:text-base">
                  <span className="font-semibold text-gray-900">Brand</span>
                  <span className="text-gray-600">{product.brand?.brandName || 'N/A'}</span>
                </div>
                <div className="flex justify-between py-2 sm:py-3 border-b text-sm sm:text-base">
                  <span className="font-semibold text-gray-900">Category</span>
                  <span className="text-gray-600">{product.category?.categoryName || 'N/A'}</span>
                </div>
                <div className="flex justify-between py-2 sm:py-3 border-b text-sm sm:text-base">
                  <span className="font-semibold text-gray-900">Available Colors</span>
                  <span className="text-gray-600">{colors.length}</span>
                </div>
                <div className="flex justify-between py-2 sm:py-3 border-b text-sm sm:text-base">
                  <span className="font-semibold text-gray-900">Available Sizes</span>
                  <span className="text-gray-600">{sizes.length}</span>
                </div>
                <div className="flex justify-between py-2 sm:py-3 border-b text-sm sm:text-base">
                  <span className="font-semibold text-gray-900">Total Variants</span>
                  <span className="text-gray-600">{variants.length}</span>
                </div>
                <div className="flex justify-between py-2 sm:py-3 border-b text-sm sm:text-base">
                  <span className="font-semibold text-gray-900">Stock Status</span>
                  <span className={displayStock > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                    {displayStock > 0 ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="text-center py-8 sm:py-12 text-gray-500">
                <Star className="mx-auto mb-4 text-gray-400" size={48} />
                <p className="text-lg sm:text-xl">Reviews feature coming soon!</p>
                <p className="text-xs sm:text-sm mt-2">Be the first to review this product</p>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-8 sm:mt-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
              {relatedProducts.map((relatedProduct) => (
                <Link
                  key={relatedProduct._id}
                  to={`/products/${relatedProduct.slug}`}
                  className="group bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
                >
                  <div className="relative h-40 sm:h-48 lg:h-64 overflow-hidden bg-gray-100">
                    <img
                      src={relatedProduct.images && relatedProduct.images.length > 0
                        ? `http://localhost:5000/${relatedProduct.images[0]}`
                        : 'https://via.placeholder.com/400?text=No+Image'
                      }
                      alt={relatedProduct.productName}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="p-3 sm:p-4">
                    <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors text-sm sm:text-base">
                      {relatedProduct.productName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base sm:text-xl font-bold text-purple-600">
                        {formatPrice(relatedProduct.finalPrice || relatedProduct.price)}
                      </span>
                      {relatedProduct.discount > 0 && (
                        <span className="text-xs sm:text-sm text-gray-400 line-through">
                          {formatPrice(relatedProduct.price)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {showImageModal && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setShowImageModal(false)}
        >
          <button
            onClick={() => setShowImageModal(false)}
            className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-white/20 backdrop-blur-sm text-white p-2 sm:p-3 rounded-full hover:bg-white/30 transition-colors"
          >
            <X size={20} className="sm:w-6 sm:h-6" />
          </button>
          <img
            src={displayImages.length > 0
              ? `http://localhost:5000/${displayImages[selectedImage]}`
              : 'https://via.placeholder.com/800?text=No+Image'
            }
            alt={product.productName}
            className="max-w-full max-h-[90vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default ProductDetail;