import React from 'react';
import {
    ShoppingBag,
    Award,
    Users,
    TrendingUp,
    Shield,
    Heart,
    Target,
    Zap,
    CheckCircle,
    Star,
    Globe,
    Truck
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AboutPage = () => {
    const stats = [
        { icon: Users, label: 'Happy Customers', value: '50,000+', color: 'purple' },
        { icon: ShoppingBag, label: 'Products Sold', value: '100,000+', color: 'pink' },
        { icon: Award, label: 'Brands', value: '500+', color: 'blue' },
        { icon: Globe, label: 'Countries', value: '25+', color: 'green' }
    ];

    const values = [
        {
            icon: Shield,
            title: 'Authenticity Guaranteed',
            description: 'Every product is verified and certified genuine. We stand behind the quality of everything we sell.',
            color: 'purple'
        },
        {
            icon: Heart,
            title: 'Customer First',
            description: 'Your satisfaction is our priority. We go above and beyond to ensure your shopping experience is exceptional.',
            color: 'pink'
        },
        {
            icon: Zap,
            title: 'Fast & Reliable',
            description: 'Quick delivery, secure packaging, and real-time tracking. Your orders reach you safely and on time.',
            color: 'blue'
        },
        {
            icon: Target,
            title: 'Quality Standards',
            description: 'We curate only the finest products that meet our rigorous quality standards.',
            color: 'green'
        }
    ];

    const milestones = [
        {
            year: '2020',
            title: 'Founded',
            description: 'Zaynah was born with a vision to revolutionize online shopping with premium quality and trust.'
        },
        {
            year: '2021',
            title: 'Expansion',
            description: 'Reached over 10,000 customers and partnered with 100+ premium national and international brands.'
        },
        {
            year: '2022',
            title: 'Innovation',
            description: 'Launched the mobile app and introduced smart features like AR-based try-on and personalized recommendations.'
        },
        {
            year: '2023',
            title: 'Growth',
            description: 'Expanded into international markets and opened the first flagship offline experience store.'
        },
        {
            year: '2024',
            title: 'Excellence',
            description: 'Recognized as a trusted luxury e-commerce platform with enhanced logistics and customer satisfaction.'
        },
        {
            year: '2025',
            title: 'Leadership',
            description: 'Achieved industry leadership by leveraging AI-driven shopping experiences and a global seller ecosystem.'
        }
    ]

    const team = [
        {
            name: 'Sarah Johnson',
            role: 'CEO & Founder',
            image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300',
            description: 'Visionary leader with 15 years in luxury retail'
        },
        {
            name: 'Michael Chen',
            role: 'Chief Technology Officer',
            image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
            description: 'Tech innovator passionate about user experience'
        },
        {
            name: 'Emily Rodriguez',
            role: 'Head of Design',
            image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300',
            description: 'Award-winning designer with an eye for luxury'
        },
        {
            name: 'David Kim',
            role: 'Operations Director',
            image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300',
            description: 'Logistics expert ensuring seamless delivery'
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-lavender-50">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-r from-purple-600 via-purple-700 to-purple-900 py-20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center text-white">
                        <span className="inline-block bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold mb-4">
                            About Zaynah
                        </span>
                        <h1 className="text-6xl font-bold mb-6">
                            Your Trusted Shopping Destination
                        </h1>
                        <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
                            We're more than just an e-commerce platform. We're your partner in discovering
                            premium quality products that elevate your lifestyle.
                        </p>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid md:grid-cols-4 gap-8">
                        {stats.map((stat, index) => (
                            <div key={index} className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-2xl transition-all transform hover:-translate-y-2">
                                <div className={`w-16 h-16 mx-auto bg-${stat.color}-100 rounded-full flex items-center justify-center mb-4`}>
                                    <stat.icon className={`text-${stat.color}-600`} size={32} />
                                </div>
                                <div className="text-4xl font-bold text-gray-900 mb-2">{stat.value}</div>
                                <div className="text-gray-600 font-semibold">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Our Story */}
            <section className="max-w-7xl mx-auto px-6 py-16">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-4xl font-bold text-gray-900 mb-6">Our Story</h2>
                        <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                            Founded in 2020, Zaynah began with a simple mission: to make premium quality
                            products accessible to everyone. What started as a small online store has grown
                            into one of the most trusted e-commerce platforms.
                        </p>
                        <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                            We carefully curate every product in our collection, partnering with the world's
                            best brands to bring you authentic, high-quality items. Our commitment to excellence
                            has earned us the trust of over 50,000 happy customers worldwide.
                        </p>
                        <p className="text-lg text-gray-700 leading-relaxed">
                            Today, we continue to innovate and expand, always keeping our customers at the
                            heart of everything we do. Join us on this journey and experience luxury shopping
                            like never before.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <img
                            src="https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=400"
                            alt="Store"
                            className="rounded-2xl shadow-xl h-64 object-cover"
                        />
                        <img
                            src="https://images.unsplash.com/photo-1556742111-a301076d9d18?w=400"
                            alt="Products"
                            className="rounded-2xl shadow-xl h-64 object-cover mt-8"
                        />
                        <img
                            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400"
                            alt="Team"
                            className="rounded-2xl shadow-xl h-64 object-cover -mt-8"
                        />
                        <img
                            src="https://images.unsplash.com/photo-1556742044-3c52d6e88c62?w=400"
                            alt="Shopping"
                            className="rounded-2xl shadow-xl h-64 object-cover"
                        />
                    </div>
                </div>
            </section>

            {/* Our Values */}
            <section className="bg-gradient-to-br from-purple-50 to-pink-50 py-16">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Core Values</h2>
                        <p className="text-lg text-gray-600">What drives us every day</p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {values.map((value, index) => (
                            <div key={index} className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all">
                                <div className={`w-16 h-16 bg-${value.color}-100 rounded-full flex items-center justify-center mb-6`}>
                                    <value.icon className={`text-${value.color}-600`} size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{value.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{value.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Timeline */}
            <section className="max-w-7xl mx-auto px-6 py-16">
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Journey</h2>
                    <p className="text-lg text-gray-600">Milestones that shaped our story</p>
                </div>

                <div className="relative">
                    {/* Timeline Line */}
                    <div className="absolute left-1/2 -translate-x-1/2 w-1 h-full bg-gradient-to-b from-purple-600 to-pink-600 hidden lg:block"></div>

                    <div className="space-y-12">
                        {milestones.map((milestone, index) => (
                            <div key={index} className={`flex flex-col lg:flex-row gap-8 items-center ${index % 2 === 0 ? 'lg:flex-row-reverse' : ''}`}>
                                <div className={`flex-1 ${index % 2 === 0 ? 'lg:text-right' : 'lg:text-left'}`}>
                                    <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all">
                                        <div className="text-4xl font-bold text-purple-600 mb-3">{milestone.year}</div>
                                        <h3 className="text-2xl font-bold text-gray-900 mb-3">{milestone.title}</h3>
                                        <p className="text-gray-600 leading-relaxed">{milestone.description}</p>
                                    </div>
                                </div>
                                <div className="relative z-10">
                                    <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center shadow-xl">
                                        <CheckCircle className="text-white" size={32} />
                                    </div>
                                </div>
                                <div className="flex-1"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team Section */}
            <section className="bg-white py-16">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
                        <p className="text-lg text-gray-600">The people behind Zaynah</p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {team.map((member, index) => (
                            <div key={index} className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-2">
                                <div className="aspect-square overflow-hidden">
                                    <img
                                        src={member.image}
                                        alt={member.name}
                                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                                    />
                                </div>
                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h3>
                                    <p className="text-purple-600 font-semibold mb-3">{member.role}</p>
                                    <p className="text-gray-600 text-sm">{member.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="bg-gradient-to-r from-purple-600 to-pink-600 py-16">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center text-white mb-12">
                        <h2 className="text-4xl font-bold mb-4">Why Choose Zaynah?</h2>
                        <p className="text-xl text-white/90">Experience the difference</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-white">
                            <Star className="mb-4" size={48} />
                            <h3 className="text-2xl font-bold mb-3">Premium Selection</h3>
                            <p className="text-white/90">Handpicked products from the world's best brands</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-white">
                            <Shield className="mb-4" size={48} />
                            <h3 className="text-2xl font-bold mb-3">100% Authentic</h3>
                            <p className="text-white/90">Verified and certified genuine products only</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-white">
                            <Truck className="mb-4" size={48} />
                            <h3 className="text-2xl font-bold mb-3">Fast Delivery</h3>
                            <p className="text-white/90">Quick and reliable shipping to your doorstep</p>
                        </div>
                    </div>

                    <div className="text-center mt-12">
                        <Link
                            to="/products"
                            className="inline-block bg-white text-purple-600 px-8 py-4 rounded-full font-bold hover:bg-purple-100 transition-all transform hover:scale-105 shadow-xl"
                        >
                            Start Shopping Now
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AboutPage;