import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  ArrowRight, 
  Star, 
  TrendingUp,
  Sparkles,
  Tag,
  Heart,
  Eye,
  ChevronLeft,
  ChevronRight,
  Shield,
  Truck,
  RotateCcw,
  Award,
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Youtube
} from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  // Professional Hero Slides - Clean and elegant
  const heroSlides = [
    {
      id: 1,
      title: "Premium Quality Fashion",
      subtitle: "New Collection 2024",
      description: "Discover elegance and style with our curated selection",
      cta: "Shop Now",
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&q=80",
      textColor: "text-gray-900",
      bgOverlay: "bg-white/40"
    },
    {
      id: 2,
      title: "Exclusive Arrivals",
      subtitle: "Limited Edition",
      description: "Be the first to own our latest premium collection",
      cta: "Explore Now",
      image: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920&q=80",
      textColor: "text-gray-900",
      bgOverlay: "bg-white/40"
    },
    {
      id: 3,
      title: "Luxury Redefined",
      subtitle: "Premium Selection",
      description: "Experience sophistication with handpicked items",
      cta: "Discover More",
      image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1920&q=80",
      textColor: "text-gray-900",
      bgOverlay: "bg-white/40"
    }
  ];

  useEffect(() => {
    fetchHomeData();
    
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(slideInterval);
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      
      const [productsRes, categoriesRes, brandsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/product'),
        axios.get('http://localhost:5000/api/category'),
        axios.get('http://localhost:5000/api/brand')
      ]);

      const products = productsRes.data.success ? productsRes.data.data : [];
      const activeProducts = products.filter(p => p.status === 'active');
      
      setFeaturedProducts(activeProducts.slice(0, 8));
      
      const sorted = [...activeProducts].sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
      setNewArrivals(sorted.slice(0, 8));
      
      const activeCategories = categoriesRes.data.success 
        ? categoriesRes.data.data.filter(c => c.status === 'active').slice(0, 6)
        : [];
      setCategories(activeCategories);
      
      const activeBrands = brandsRes.data.success 
        ? brandsRes.data.data.filter(b => b.status === 'active').slice(0, 8)
        : [];
      setBrands(activeBrands);

    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      toast.success('Thank you for subscribing!');
      setNewsletterEmail('');
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.message) {
      toast.success('Message sent! We\'ll get back to you soon.');
      setContactForm({ name: '', email: '', phone: '', message: '' });
    } else {
      toast.error('Please fill in all required fields');
    }
  };

  const ProductCard = ({ product }) => {
    const [isHovered, setIsHovered] = useState(false);
    
    const discount = product.discount || 0;
    const finalPrice = product.finalPrice || product.price;
    const hasDiscount = discount > 0;

    return (
      <Link 
        to={`/products/${product.slug}`}
        className="group relative bg-white rounded-xl sm:rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative h-48 sm:h-56 lg:h-64 overflow-hidden bg-gray-100">
          <img
            src={product.images && product.images.length > 0 
              ? `http://localhost:5000/${product.images[0]}`
              : 'https://via.placeholder.com/400x500?text=No+Image'
            }
            alt={product.productName}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          
          {hasDiscount && (
            <div className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-red-500 text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold shadow-lg">
              {discount}% OFF
            </div>
          )}

          {new Date() - new Date(product.createdAt) < 7 * 24 * 60 * 60 * 1000 && (
            <div className="absolute top-2 sm:top-3 left-2 sm:left-3 bg-green-500 text-white px-2 sm:px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
              <Sparkles size={12} />
              NEW
            </div>
          )}

          <div className={`absolute inset-0 bg-black/40 flex items-center justify-center gap-3 transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}>
            <button className="bg-white text-purple-600 p-2 sm:p-3 rounded-full hover:bg-purple-600 hover:text-white transition-colors shadow-lg">
              <Eye size={18} />
            </button>
            <button className="bg-white text-purple-600 p-2 sm:p-3 rounded-full hover:bg-purple-600 hover:text-white transition-colors shadow-lg">
              <Heart size={18} />
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-4 lg:p-5">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs mb-2">
            {product.category?.categoryName && (
              <span className="bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full font-semibold">
                {product.category.categoryName}
              </span>
            )}
            {product.brand?.brandName && (
              <span className="text-gray-500">• {product.brand.brandName}</span>
            )}
          </div>

          <h3 className="font-bold text-gray-900 text-sm sm:text-base lg:text-lg mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors min-h-[2.5rem] sm:min-h-[3rem]">
            {product.productName}
          </h3>

          <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
            <span className="text-lg sm:text-xl lg:text-2xl font-bold text-purple-600">
              {formatPrice(finalPrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs sm:text-sm text-gray-400 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm mb-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4].map((star) => (
                <Star key={star} size={12} className="text-yellow-500 sm:w-3.5 sm:h-3.5" fill="currentColor" />
              ))}
              <Star size={12} className="text-gray-300 sm:w-3.5 sm:h-3.5" />
              <span className="text-gray-600 ml-1">(4.0)</span>
            </div>
            {product.stock > 0 && (
              <span className="text-green-600 font-semibold">In Stock</span>
            )}
          </div>

          <button className="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-2 sm:py-2.5 lg:py-3 rounded-lg sm:rounded-xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base">
            <ShoppingBag size={16} className="sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Add to Cart</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-50">
      <Toaster position="top-right" />
      
      {loading ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600"></div>
        </div>
      ) : (
        <>
          {/* Professional Hero Slider */}
          <section className="relative h-[400px] sm:h-[500px] lg:h-[600px] overflow-hidden">
            {heroSlides.map((slide, index) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  index === currentSlide ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${slide.image})` }}
                />
                <div className={`absolute inset-0 backdrop-blur-[2px] ${slide.bgOverlay}`} />
                
                <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center">
                  <div className={`${slide.textColor} max-w-xl lg:max-w-2xl`}>
                    <p className="text-sm sm:text-base lg:text-lg font-semibold mb-2 sm:mb-3 flex items-center gap-2 opacity-80">
                      <Sparkles size={18} />
                      {slide.subtitle}
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold mb-3 sm:mb-4 lg:mb-6 leading-tight">
                      {slide.title}
                    </h1>
                    <p className="text-base sm:text-lg lg:text-xl mb-6 sm:mb-8 opacity-90">
                      {slide.description}
                    </p>
                    <Link
                      to="/products"
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-800 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full font-bold text-sm sm:text-base lg:text-lg hover:shadow-2xl transition-all transform hover:scale-105"
                    >
                      {slide.cta}
                      <ArrowRight size={20} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={prevSlide}
              className="absolute left-2 sm:left-4 lg:left-6 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm text-gray-900 p-2 sm:p-3 lg:p-4 rounded-full hover:bg-white transition-all shadow-lg"
            >
              <ChevronLeft size={20} className="sm:w-6 sm:h-6 lg:w-7 lg:h-7" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-2 sm:right-4 lg:right-6 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm text-gray-900 p-2 sm:p-3 lg:p-4 rounded-full hover:bg-white transition-all shadow-lg"
            >
              <ChevronRight size={20} className="sm:w-6 sm:h-6 lg:w-7 lg:h-7" />
            </button>

            <div className="absolute bottom-4 sm:bottom-6 lg:bottom-8 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3">
              {heroSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2 sm:h-3 rounded-full transition-all ${
                    index === currentSlide 
                      ? 'bg-purple-600 w-6 sm:w-8' 
                      : 'bg-gray-400 w-2 sm:w-3 hover:bg-gray-500'
                  }`}
                />
              ))}
            </div>
          </section>

          {/* Categories Section - With Images */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
                Shop by Category
              </h2>
              <p className="text-gray-600 text-base sm:text-lg">
                Discover our curated collections
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-6">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/products?category=${category._id}`}
                  className="group relative bg-white rounded-xl sm:rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className="aspect-square relative overflow-hidden">
                    {category.image ? (
                      <img
                        src={`http://localhost:5000/${category.image}`}
                        alt={category.categoryName}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                        <span className="text-4xl sm:text-5xl lg:text-6xl">
                          {category.icon || '📦'}
                        </span>
                      </div>
                    )}
                    
                    {/* Dark overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    {/* Category Name */}
                    <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3 lg:p-4 bg-gradient-to-t from-black/80 to-transparent">
                      <h3 className="font-bold text-white text-xs sm:text-sm lg:text-base text-center group-hover:scale-105 transition-transform">
                        {category.categoryName}
                      </h3>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Featured Products */}
          <section className="bg-gradient-to-br from-purple-50 to-pink-50 py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 sm:mb-12 gap-4">
                <div>
                  <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2 flex items-center gap-2 sm:gap-3">
                    <TrendingUp className="text-purple-600" size={28} />
                    Featured Products
                  </h2>
                  <p className="text-gray-600 text-base sm:text-lg">
                    Handpicked items just for you
                  </p>
                </div>
                <Link
                  to="/products"
                  className="text-purple-600 font-semibold hover:text-purple-700 flex items-center gap-2 text-sm sm:text-base"
                >
                  View All
                  <ArrowRight size={18} />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                {featuredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            </div>
          </section>

          {/* New Arrivals */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 sm:mb-12 gap-4">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2 flex items-center gap-2 sm:gap-3">
                  <Sparkles className="text-purple-600" size={28} />
                  New Arrivals
                </h2>
                <p className="text-gray-600 text-base sm:text-lg">
                  Fresh products just landed
                </p>
              </div>
              <Link
                to="/products?sort=newest"
                className="text-purple-600 font-semibold hover:text-purple-700 flex items-center gap-2 text-sm sm:text-base"
              >
                View All
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </section>

          {/* Featured Brands - With Logo Support */}
          <section className="bg-white py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="text-center mb-8 sm:mb-12">
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
                  Featured Brands
                </h2>
                <p className="text-gray-600 text-base sm:text-lg">
                  Shop from premium brands you love
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4 lg:gap-6">
                {brands.map((brand) => (
                  <Link
                    key={brand._id}
                    to={`/products?brand=${brand._id}`}
                    className="group bg-gray-50 rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:bg-purple-50 hover:shadow-lg transition-all duration-300 flex items-center justify-center aspect-square"
                  >
                    {brand.logo || brand.image ? (
                      <img
                        src={`http://localhost:5000/uploads/brands/${brand.logo || brand.image}`}
                        alt={brand.brandName}
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                      />
                    ) : (
                      <div className="text-center">
                        <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto bg-white rounded-full flex items-center justify-center mb-2 sm:mb-3 shadow-md group-hover:shadow-lg transition-shadow">
                          <Tag className="text-purple-600" size={24} />
                        </div>
                        <p className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors text-xs sm:text-sm">
                          {brand.brandName}
                        </p>
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* About Section */}
          <section id="about" className="bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 py-12 sm:py-16 lg:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                <div className="text-white">
                  <span className="inline-block bg-white/20 backdrop-blur-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold mb-3 sm:mb-4">
                    About Zaynah
                  </span>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">
                    Your Trusted Shopping Destination
                  </h2>
                  <p className="text-base sm:text-lg lg:text-xl text-white/90 mb-4 sm:mb-6 leading-relaxed">
                    Since 2020, Zaynah has been delivering premium quality products to customers worldwide. 
                    We believe in authenticity, quality, and exceptional customer service.
                  </p>
                  <p className="text-sm sm:text-base lg:text-lg text-white/80 mb-6 sm:mb-8 leading-relaxed">
                    Our curated collection features handpicked items from the world's best brands. 
                    Every product is verified for authenticity and quality before it reaches you.
                  </p>
                  
                  <div className="grid grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                    <div className="text-center">
                      <div className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2">50K+</div>
                      <div className="text-white/80 text-xs sm:text-sm">Happy Customers</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2">10K+</div>
                      <div className="text-white/80 text-xs sm:text-sm">Products</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2">500+</div>
                      <div className="text-white/80 text-xs sm:text-sm">Brands</div>
                    </div>
                  </div>

                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 bg-white text-purple-600 px-6 sm:px-8 py-3 sm:py-4 rounded-full font-bold hover:bg-purple-100 transition-all transform hover:scale-105 shadow-xl text-sm sm:text-base"
                  >
                    Learn More About Us
                    <ArrowRight size={18} />
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 hover:bg-white/20 transition-all">
                    <Shield className="text-white mb-3 sm:mb-4" size={32} />
                    <h3 className="text-white font-bold text-base sm:text-lg lg:text-xl mb-1 sm:mb-2">100% Authentic</h3>
                    <p className="text-white/80 text-xs sm:text-sm">All products are verified and guaranteed genuine</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 hover:bg-white/20 transition-all mt-4 sm:mt-6 lg:mt-8">
                    <Truck className="text-white mb-3 sm:mb-4" size={32} />
                    <h3 className="text-white font-bold text-base sm:text-lg lg:text-xl mb-1 sm:mb-2">Fast Delivery</h3>
                    <p className="text-white/80 text-xs sm:text-sm">Quick and reliable shipping to your doorstep</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 hover:bg-white/20 transition-all -mt-4 sm:-mt-6 lg:-mt-8">
                    <RotateCcw className="text-white mb-3 sm:mb-4" size={32} />
                    <h3 className="text-white font-bold text-base sm:text-lg lg:text-xl mb-1 sm:mb-2">Easy Returns</h3>
                    <p className="text-white/80 text-xs sm:text-sm">Hassle-free 30-day return policy</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 hover:bg-white/20 transition-all">
                    <Award className="text-white mb-3 sm:mb-4" size={32} />
                    <h3 className="text-white font-bold text-base sm:text-lg lg:text-xl mb-1 sm:mb-2">Premium Quality</h3>
                    <p className="text-white/80 text-xs sm:text-sm">Curated selection of top-tier products</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Contact Section */}
          <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
                Get In Touch
              </h2>
              <p className="text-gray-600 text-base sm:text-lg">
                We'd love to hear from you. Send us a message!
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
              {/* Contact Form */}
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Send Us a Message</h3>
                <form onSubmit={handleContactSubmit} className="space-y-4 sm:space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                      className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="John Doe"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                      className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="john@example.com"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({...contactForm, phone: e.target.value})}
                      className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="+91 1234567890"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Your Message *
                    </label>
                    <textarea
                      value={contactForm.message}
                      onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                      rows="5"
                      className="w-full px-4 py-2.5 sm:py-3 border-2 border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
                      placeholder="Tell us how we can help you..."
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-3 sm:py-4 rounded-lg sm:rounded-xl font-bold hover:shadow-xl transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    <Send size={18} />
                    Send Message
                  </button>
                </form>
              </div>

              {/* Contact Info */}
              <div className="space-y-6 sm:space-y-8">
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl sm:rounded-2xl p-6 sm:p-8">
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Contact Information</h3>
                  
                  <div className="space-y-4 sm:space-y-6">
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <MapPin className="text-white" size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 mb-1 text-sm sm:text-base">Our Location</h4>
                        <p className="text-gray-600 text-xs sm:text-sm">
                          123 Luxury Street, Fashion District<br />
                          Mumbai, Maharashtra 400001<br />
                          India
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Phone className="text-white" size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 mb-1 text-sm sm:text-base">Phone Number</h4>
                        <p className="text-gray-600 text-xs sm:text-sm">
                          +91 1800-123-4567<br />
                          +91 9876543210
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Mail className="text-white" size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 mb-1 text-sm sm:text-base">Email Address</h4>
                        <p className="text-gray-600 text-xs sm:text-sm">
                          support@zaynah.com<br />
                          info@zaynah.com
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Clock className="text-white" size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 mb-1 text-sm sm:text-base">Business Hours</h4>
                        <p className="text-gray-600 text-xs sm:text-sm">
                          Monday - Friday: 9:00 AM - 6:00 PM<br />
                          Saturday: 10:00 AM - 4:00 PM<br />
                          Sunday: Closed
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl sm:rounded-2xl p-6 sm:p-8 text-white">
                  <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Follow Us</h3>
                  <p className="text-white/90 mb-4 sm:mb-6 text-sm sm:text-base">
                    Stay connected with us on social media for the latest updates, exclusive offers, and more!
                  </p>
                  <div className="flex gap-3 sm:gap-4">
                    <a href="#" className="w-10 h-10 sm:w-12 sm:h-12 bg-white text-purple-600 rounded-full flex items-center justify-center hover:bg-purple-100 transition-colors">
                      <Facebook size={20} />
                    </a>
                    <a href="#" className="w-10 h-10 sm:w-12 sm:h-12 bg-white text-purple-600 rounded-full flex items-center justify-center hover:bg-purple-100 transition-colors">
                      <Instagram size={20} />
                    </a>
                    <a href="#" className="w-10 h-10 sm:w-12 sm:h-12 bg-white text-purple-600 rounded-full flex items-center justify-center hover:bg-purple-100 transition-colors">
                      <Twitter size={20} />
                    </a>
                    <a href="#" className="w-10 h-10 sm:w-12 sm:h-12 bg-white text-purple-600 rounded-full flex items-center justify-center hover:bg-purple-100 transition-colors">
                      <Linkedin size={20} />
                    </a>
                    <a href="#" className="w-10 h-10 sm:w-12 sm:h-12 bg-white text-purple-600 rounded-full flex items-center justify-center hover:bg-purple-100 transition-colors">
                      <Youtube size={20} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Newsletter Section */}
          <section className="bg-gradient-to-r from-purple-600 to-pink-600 py-12 sm:py-16">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3 sm:mb-4">
                Subscribe to Our Newsletter
              </h2>
              <p className="text-base sm:text-lg lg:text-xl text-white/90 mb-6 sm:mb-8">
                Get exclusive offers, new arrivals, and more delivered to your inbox
              </p>
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 sm:gap-4 max-w-xl mx-auto">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 px-4 sm:px-6 py-3 sm:py-4 rounded-full focus:outline-none focus:ring-4 focus:ring-white/30 text-sm sm:text-base"
                  required
                />
                <button 
                  type="submit"
                  className="bg-white text-purple-600 px-6 sm:px-8 py-3 sm:py-4 rounded-full font-bold hover:bg-purple-100 transition-all transform hover:scale-105 shadow-lg text-sm sm:text-base"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </section>

          {/* Features Section */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
              <div className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto bg-purple-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                  <Truck className="text-purple-600" size={24} />
                </div>
                <h3 className="font-bold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">Free Shipping</h3>
                <p className="text-gray-600 text-xs sm:text-sm">On orders over ₹999</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                  <Shield className="text-green-600" size={24} />
                </div>
                <h3 className="font-bold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">Secure Payment</h3>
                <p className="text-gray-600 text-xs sm:text-sm">100% secure transactions</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                  <RotateCcw className="text-blue-600" size={24} />
                </div>
                <h3 className="font-bold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">Easy Returns</h3>
                <p className="text-gray-600 text-xs sm:text-sm">30-day return policy</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto bg-orange-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                  <Award className="text-orange-600" size={24} />
                </div>
                <h3 className="font-bold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">24/7 Support</h3>
                <p className="text-gray-600 text-xs sm:text-sm">Always here to help</p>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white pt-12 sm:pt-16 pb-6 sm:pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12 mb-8 sm:mb-12">
                {/* About */}
                <div>
                  <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-lg flex items-center justify-center">
                      <ShoppingBag className="text-purple-600" size={20} />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold">Zaynah</h3>
                  </div>
                  <p className="text-gray-300 mb-4 sm:mb-6 text-sm sm:text-base">
                    Your trusted destination for premium quality products. 
                    Shop with confidence and style.
                  </p>
                  <div className="flex gap-3 sm:gap-4">
                    <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 bg-white text-gray-900 rounded-full flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors">
                      <Facebook size={18} />
                    </a>
                    <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 bg-white text-gray-900 rounded-full flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors">
                      <Instagram size={18} />
                    </a>
                    <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 bg-white text-gray-900 rounded-full flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors">
                      <Twitter size={18} />
                    </a>
                    <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 bg-white text-gray-900 rounded-full flex items-center justify-center hover:bg-purple-600 hover:text-white transition-colors">
                      <Youtube size={18} />
                    </a>
                  </div>
                </div>

                {/* Quick Links */}
                <div>
                  <h3 className="text-base sm:text-lg font-bold mb-4 sm:mb-6">Quick Links</h3>
                  <ul className="space-y-2 sm:space-y-3">
                    <li><Link to="/" className="text-gray-300 hover:text-white transition-colors text-sm sm:text-base">Home</Link></li>
                    <li><Link to="/products" className="text-gray-300 hover:text-white transition-colors text-sm sm:text-base">Shop</Link></li>
                    <li><Link to="/about" className="text-gray-300 hover:text-white transition-colors text-sm sm:text-base">About Us</Link></li>
                    <li><Link to="/contact" className="text-gray-300 hover:text-white transition-colors text-sm sm:text-base">Contact</Link></li>
                    <li><Link to="/cart" className="text-gray-300 hover:text-white transition-colors text-sm sm:text-base">Cart</Link></li>
                  </ul>
                </div>

                {/* Customer Service */}
                <div>
                  <h3 className="text-base sm:text-lg font-bold mb-4 sm:mb-6">Customer Service</h3>
                  <ul className="space-y-2 sm:space-y-3">
                    <li><a href="#" className="text-gray-300 hover:text-white transition-colors text-sm sm:text-base">Track Order</a></li>
                    <li><a href="#" className="text-gray-300 hover:text-white transition-colors text-sm sm:text-base">Returns & Exchanges</a></li>
                    <li><a href="#" className="text-gray-300 hover:text-white transition-colors text-sm sm:text-base">Shipping Info</a></li>
                    <li><a href="#" className="text-gray-300 hover:text-white transition-colors text-sm sm:text-base">FAQs</a></li>
                    <li><a href="#" className="text-gray-300 hover:text-white transition-colors text-sm sm:text-base">Size Guide</a></li>
                  </ul>
                </div>

                {/* Contact Info */}
                <div>
                  <h3 className="text-base sm:text-lg font-bold mb-4 sm:mb-6">Contact Us</h3>
                  <ul className="space-y-3 sm:space-y-4">
                    <li className="flex items-start gap-2 sm:gap-3">
                      <MapPin size={18} className="text-purple-400 flex-shrink-0 mt-1" />
                      <span className="text-gray-300 text-sm sm:text-base">123 Luxury Street, Mumbai, India</span>
                    </li>
                    <li className="flex items-start gap-2 sm:gap-3">
                      <Phone size={18} className="text-purple-400 flex-shrink-0 mt-1" />
                      <span className="text-gray-300 text-sm sm:text-base">+91 1800-123-4567</span>
                    </li>
                    <li className="flex items-start gap-2 sm:gap-3">
                      <Mail size={18} className="text-purple-400 flex-shrink-0 mt-1" />
                      <span className="text-gray-300 text-sm sm:text-base">support@zaynah.com</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="border-t border-gray-700 pt-6 sm:pt-8 flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
                <p className="text-gray-400 text-xs sm:text-sm text-center sm:text-left">
                  © 2024 Zaynah. All rights reserved.
                </p>
                <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                  <a href="#" className="text-gray-400 hover:text-white text-xs sm:text-sm transition-colors">Privacy Policy</a>
                  <a href="#" className="text-gray-400 hover:text-white text-xs sm:text-sm transition-colors">Terms of Service</a>
                  <a href="#" className="text-gray-400 hover:text-white text-xs sm:text-sm transition-colors">Cookie Policy</a>
                </div>
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
};

export default HomePage;