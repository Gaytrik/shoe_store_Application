import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";
import RequireUser from "../components/store/RequireUser";
import AdminLayout from "../layouts/AdminLayout";
import StoreLayout from "../layouts/StoreLayout";
import AdminLogin from "../pages/auth/AdminLogin";
import Dashboard from "../pages/admin/Dashboard";
import CategoryList from "../pages/admin/categories/CategoryList";
import ProductList from "../pages/admin/products/ProductList";
import ProductForm from "../pages/admin/products/ProductForm";
import LowStock from "../pages/admin/products/LowStock";
import UserList from "../pages/admin/users/UserList";
import BannerList from "../pages/admin/banners/BannerList";
import BannerForm from "../pages/admin/banners/BannerForm";
import CouponList from "../pages/admin/coupons/CouponList";
import CouponForm from "../pages/admin/coupons/CouponForm";
import OrderList from "../pages/admin/orders/OrderList";
import Home from "../pages/store/Home";
import Login from "../pages/store/Login";
import Register from "../pages/store/Register";
import ProductListing from "../pages/store/ProductListing";
import ProductDetail from "../pages/store/ProductDetail";
import Cart from "../pages/store/Cart";
import Wishlist from "../pages/store/Wishlist";
import Addresses from "../pages/store/Addresses";
import Profile from "../pages/store/Profile";
import Orders from "../pages/store/Orders";
import OrderDetail from "../pages/store/OrderDetail";
import OrderSuccess from "../pages/store/OrderSuccess";
import Checkout from "../pages/store/Checkout";
import HelpPage from "../pages/store/HelpPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <StoreLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "products", element: <ProductListing /> },
      { path: "products/:slug", element: <ProductDetail /> },
      { path: "help/:slug", element: <HelpPage /> },
      { path: "cart", element: <RequireUser><Cart /></RequireUser> },
      { path: "wishlist", element: <RequireUser><Wishlist /></RequireUser> },
      { path: "addresses", element: <RequireUser><Addresses /></RequireUser> },
      { path: "profile", element: <RequireUser><Profile /></RequireUser> },
      { path: "orders", element: <RequireUser><Orders /></RequireUser> },
      { path: "orders/:id", element: <RequireUser><OrderDetail /></RequireUser> },
      { path: "checkout", element: <RequireUser><Checkout /></RequireUser> },
      { path: "order-success/:id", element: <RequireUser><OrderSuccess /></RequireUser> },
    ],
  },
  { path: "/admin/login", element: <AdminLogin /> },
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "dashboard", element: <Dashboard /> },
      { path: "categories", element: <CategoryList /> },
      { path: "products", element: <ProductList /> },
      { path: "products/create", element: <ProductForm /> },
      { path: "products/:id/edit", element: <ProductForm /> },
      { path: "low-stock", element: <LowStock /> },
      { path: "users", element: <UserList /> },
      { path: "banners", element: <BannerList /> },
      { path: "banners/create", element: <BannerForm /> },
      { path: "banners/:id/edit", element: <BannerForm /> },
      { path: "coupons", element: <CouponList /> },
      { path: "coupons/create", element: <CouponForm /> },
      { path: "coupons/:id/edit", element: <CouponForm /> },
      { path: "orders", element: <OrderList /> },
    ],
  },
]);