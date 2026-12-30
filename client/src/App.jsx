import { useEffect, useLayoutEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { useNavigate } from "react-router-dom";

import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import AIAssistantHover from "./components/common/AIAssistantHover";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import NotFound from "./pages/NotFound";
import Cart from "./pages/Cart.jsx";
import PCBuilder from "./pages/PCBuilder";
import Compare from "./pages/Compare";
import Register from "./pages/Register";
import SellerRegister from "./pages/SellerRegister";
import SellerLogin from "./pages/SellerLogin";
import SellerDashboard from "./pages/SellerDashboard";
import AdminSellerApprovals from "./pages/AdminSellerApprovals";
import Login from "./pages/Login";
import Wishlist from "./pages/Wishlist.jsx";
import Assistant from "./pages/Assistant.jsx";
import Checkout from "./pages/Checkout.jsx";
import Orders from "./pages/Orders.jsx";

function RequireCustomerLogin({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login?redirect=%2Fcheckout" replace />;
  }

  return children;
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const isAppEntry = new URLSearchParams(location.search).get("vfapp") === "1";

  useEffect(() => {
    if (!isAppEntry) return;
    if (isAuthenticated) {
      if (location.pathname !== "/") navigate("/", { replace: true });
    } else if (location.pathname !== "/login") {
      navigate("/login", { replace: true });
    }
  }, [isAppEntry, isAuthenticated, location.pathname, navigate]);
  const isAssistantPage = location.pathname === "/ai-assistant" || location.pathname === "/ai-assistant/";
  const isCustomerAuthPage = ["/login", "/register"].includes(location.pathname);

  // Reset scroll on route changes so navigation (including post-registration)
  // starts at the top instead of retaining the previous page's scroll position.
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [location.key]);

  return (
    <>
      {!isCustomerAuthPage && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<RequireCustomerLogin><Checkout /></RequireCustomerLogin>} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:orderId" element={<Orders detail />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/builder" element={<PCBuilder />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/ai-assistant" element={<Assistant />} />
        <Route path="/register" element={<Register />} />
        <Route path="/seller/register" element={<SellerRegister />} />
        <Route path="/seller/login" element={<SellerLogin />} />
        <Route path="/seller/dashboard" element={<SellerDashboard />} />
        <Route path="/admin/seller-approvals" element={<AdminSellerApprovals />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      {!isAssistantPage && !isCustomerAuthPage && <AIAssistantHover />}
      {!isCustomerAuthPage && <Footer />}
    </>
  );
}

export default App;
