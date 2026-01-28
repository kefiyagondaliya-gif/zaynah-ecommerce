import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  Award,
  Palette,
  Ruler,
  Grid3x3,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Home,
  ShoppingBag,
  Users
} from 'lucide-react';

const ProductLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const menuItems = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard',
    },
    {
      title: 'Masters',
      icon: Grid3x3,
      isDropdown: true,
      dropdownId: 'masters',
      submenu: [
        { title: 'Category Master', path: '/categoryTable', icon: Tags },
        { title: 'Brand Master', path: '/brandTable', icon: Award },
        { title: 'Color Master', path: '/colorTable', icon: Palette },
        { title: 'Size Master', path: '/sizeTable', icon: Ruler },
      ]
    },
    {
      title: 'Products',
      icon: Package,
      isDropdown: true,
      dropdownId: 'products',
      submenu: [
        { title: 'Product Master', path: '/productTable', icon: Package },
        { title: 'Variant Master', path: '/varientTable', icon: Grid3x3 },
      ]
    },
  ];

  const quickLinks = [
    { title: 'User Management', path: '/user', icon: Users },
    { title: 'Frontend View', path: '/', icon: Home },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            {isMobileSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <h1 className="text-xl font-bold text-purple-600">Product Admin</h1>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen bg-gradient-to-b from-purple-700 via-purple-800 to-purple-900 text-white transition-all duration-300 z-50 ${
          isSidebarOpen ? 'w-64' : 'w-20'
        } ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 overflow-y-auto`}
      >
        {/* Header */}
        <div className="p-6 border-b border-purple-600">
          <div className="flex items-center justify-between">
            {isSidebarOpen && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                  <ShoppingBag className="text-purple-700" size={24} />
                </div>
                <div>
                  <h1 className="text-xl font-bold">Product Admin</h1>
                  <p className="text-xs text-purple-300">Inventory Management</p>
                </div>
              </div>
            )}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="hidden lg:block p-2 hover:bg-purple-600 rounded-lg transition-colors"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <div key={item.title}>
              {item.isDropdown ? (
                <>
                  <button
                    onClick={() =>
                      setOpenDropdown(openDropdown === item.dropdownId ? '' : item.dropdownId)
                    }
                    className={`w-full flex items-center justify-between p-3 rounded-lg hover:bg-purple-600 transition-colors ${
                      openDropdown === item.dropdownId ? 'bg-purple-600' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={20} />
                      {isSidebarOpen && <span className="font-semibold">{item.title}</span>}
                    </div>
                    {isSidebarOpen && (
                      <ChevronDown
                        size={18}
                        className={`transition-transform ${
                          openDropdown === item.dropdownId ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                  </button>

                  {/* Submenu */}
                  {openDropdown === item.dropdownId && isSidebarOpen && (
                    <div className="ml-4 mt-2 space-y-1 border-l-2 border-purple-600 pl-4">
                      {item.submenu.map((subItem) => (
                        <Link
                          key={subItem.path}
                          to={subItem.path}
                          onClick={() => setIsMobileSidebarOpen(false)}
                          className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                            isActive(subItem.path)
                              ? 'bg-white text-purple-700 font-semibold'
                              : 'hover:bg-purple-600'
                          }`}
                        >
                          <subItem.icon size={18} />
                          <span className="text-sm">{subItem.title}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  to={item.path}
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    isActive(item.path)
                      ? 'bg-white text-purple-700 font-semibold'
                      : 'hover:bg-purple-600'
                  }`}
                >
                  <item.icon size={20} />
                  {isSidebarOpen && <span className="font-semibold">{item.title}</span>}
                </Link>
              )}
            </div>
          ))}

          {/* Quick Links */}
          {isSidebarOpen && (
            <>
              <div className="pt-6 mt-6 border-t border-purple-600">
                <p className="text-xs font-semibold text-purple-300 uppercase mb-3 px-3">
                  Quick Links
                </p>
                {quickLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsMobileSidebarOpen(false)}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-purple-600 transition-colors"
                  >
                    <link.icon size={18} />
                    <span className="text-sm">{link.title}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </nav>

        {/* Logout Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-purple-600 bg-purple-900">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-600 transition-colors text-white"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-semibold">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main
        className={`transition-all duration-300 ${
          isSidebarOpen ? 'lg:ml-64' : 'lg:ml-20'
        } pt-16 lg:pt-0`}
      >
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
};

export default ProductLayout;