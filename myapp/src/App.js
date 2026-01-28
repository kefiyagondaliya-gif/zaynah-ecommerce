import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/layout.js";
import ProductLayout from "./components/ProductLayout.js";
import ProtectedRoute from "./components/ProtectedRoute.js";
import UserTable from "./components/table";
import Register from "./components/register.js";
import Login from "./components/login.js";
import AdminLogin from "./components/AdminLogin.js";
import Preview from "./components/preview";
import CountryTable from "./components/countryTable";
import CountryMaster from "./components/countryMaster";
import StateMaster from "./components/stateMaster";
import StateTable from "./components/stateTable";
import CityMaster from "./components/cityMaster";
import CityTable from "./components/cityTable";
import CategoryTable from "./components/categoryTable.js";
import BrandTable from "./components/brandTable.js";
import ProductTable from "./components/productTable.js";
import ColorTable from "./components/colorTable.js";
import SizeTable from "./components/sizeTable.js";
import VarientTable from "./components/varientTable.js";
import Dashboard from "./components/adminDashboard.js";
import HomePage from "./components/homePage.js";
import ProductListing from "./components/productListing.js";
import ProductDetail from "./components/productDetail.js";
import CartPage from "./components/cartPage.js";
import CheckoutPage from "./components/checkoutPage.js";
import OrderSuccess from "./components/orderSuccess.js";
import WishlistPage from "./components/WishlistPage.js";
import AboutPage from "./components/AboutPage.js";
import ContactPage from "./components/ContactPage.js";
import FrontendLayout from "./components/frontendLayout.js";

function App() {
  return (
    <Router>
      <Routes>
        {/* ========== PUBLIC ROUTES ========== */}

        {/* Customer Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin Authentication */}
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* ========== FRONTEND ROUTES (Customer-facing - All Public) ========== */}
        <Route
          path="/"
          element={
            <FrontendLayout>
              <HomePage />
            </FrontendLayout>
          }
        />

        <Route
          path="/products"
          element={
            <FrontendLayout>
              <ProductListing />
            </FrontendLayout>
          }
        />

        <Route
          path="/products/:slug"
          element={
            <FrontendLayout>
              <ProductDetail />
            </FrontendLayout>
          }
        />

        <Route
          path="/cart"
          element={
            <FrontendLayout>
              <CartPage />
            </FrontendLayout>
          }
        />

        {/* Wishlist - PUBLIC (works for guests and logged-in users) */}
        <Route
          path="/wishlist"
          element={
            <FrontendLayout>
              <WishlistPage />
            </FrontendLayout>
          }
        />

        <Route
          path="/checkout"
          element={
            <FrontendLayout>
              <CheckoutPage />
            </FrontendLayout>
          }
        />

        <Route
          path="/order-success"
          element={
            <FrontendLayout>
              <OrderSuccess />
            </FrontendLayout>
          }
        />

        <Route
          path="/about"
          element={
            <FrontendLayout>
              <AboutPage />
            </FrontendLayout>
          }
        />

        <Route
          path="/contact"
          element={
            <FrontendLayout>
              <ContactPage />
            </FrontendLayout>
          }
        />

        {/* ========== ADMIN ROUTES - User Management (Protected) ========== */}
        <Route
          path="/user"
          element={
            <ProtectedRoute>
              <Layout>
                <UserTable />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/register/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <Register />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/preview/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <Preview />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Country Management (Protected) */}
        <Route
          path="/countryTable"
          element={
            <ProtectedRoute>
              <Layout>
                <CountryTable />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/countryMaster"
          element={
            <ProtectedRoute>
              <Layout>
                <CountryMaster />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/countryMaster/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <CountryMaster />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* State Management (Protected) */}
        <Route
          path="/stateMaster"
          element={
            <ProtectedRoute>
              <Layout>
                <StateMaster />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/stateMaster/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <StateMaster />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/stateTable"
          element={
            <ProtectedRoute>
              <Layout>
                <StateTable />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* City Management (Protected) */}
        <Route
          path="/cityMaster"
          element={
            <ProtectedRoute>
              <Layout>
                <CityMaster />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/cityMaster/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <CityMaster />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/cityTable"
          element={
            <ProtectedRoute>
              <Layout>
                <CityTable />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* ========== PRODUCT MANAGEMENT ROUTES (Protected) ========== */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <ProductLayout>
                <Dashboard />
              </ProductLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/categoryTable"
          element={
            <ProtectedRoute>
              <ProductLayout>
                <CategoryTable />
              </ProductLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/brandTable"
          element={
            <ProtectedRoute>
              <ProductLayout>
                <BrandTable />
              </ProductLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/productTable"
          element={
            <ProtectedRoute>
              <ProductLayout>
                <ProductTable />
              </ProductLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/colorTable"
          element={
            <ProtectedRoute>
              <ProductLayout>
                <ColorTable />
              </ProductLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/sizeTable"
          element={
            <ProtectedRoute>
              <ProductLayout>
                <SizeTable />
              </ProductLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/varientTable"
          element={
            <ProtectedRoute>
              <ProductLayout>
                <VarientTable />
              </ProductLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;