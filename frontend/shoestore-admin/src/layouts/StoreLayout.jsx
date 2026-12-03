import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  FiHeart, FiHome, FiLogOut, FiMenu, FiMessageSquare, FiSearch,
  FiShoppingBag, FiShoppingCart, FiUser, FiX,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { fetchCategories, fetchProducts, getCart } from "../api/storeApi";
import Footer from "../components/store/Footer";

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

function useDebounced(value, ms = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/* ---------- Search (desktop + mobile dono me use hota hai) ---------- */
function SearchBox({ categories, showCategory = true, className = "" }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const term = useDebounced(q.trim());

  const { data, isFetching } = useQuery({
    queryKey: ["nav-search", term],
    queryFn: () => fetchProducts({ search: term, size_: 5 }),
    enabled: term.length > 0,
  });
  const results = data?.content ?? [];

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const goListing = (search, category) => {
    const p = new URLSearchParams();
    if (search) p.set("search", search);
    if (category) p.set("category", category);
    setOpen(false);
    navigate(`/products${p.toString() ? `?${p}` : ""}`);
  };

  const submit = (e) => {
    e.preventDefault();
    goListing(q.trim(), cat);
  };

  return (
    <div className={`relative ${className}`} ref={ref}>
      <form onSubmit={submit}
        className="flex overflow-hidden rounded-xl border-2 border-gray-200 shadow-sm transition hover:border-gray-800">
        <div className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-gray-400" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onFocus={() => q.trim() && setOpen(true)}
            placeholder="Search for shoes, brands..."
            className="w-full bg-gray-50 py-3 pl-11 pr-3 text-sm focus:bg-white focus:outline-none"
          />
        </div>
        {showCategory && (
          <select
            value={cat}
            onChange={(e) => { setCat(e.target.value); if (!q.trim()) goListing("", e.target.value); }}
            className="hidden max-w-[170px] cursor-pointer border-l-2 border-gray-200 bg-white px-3 text-sm focus:outline-none md:block"
          >
            <option value="">All category</option>
            {categories?.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        )}
        <button type="submit" className="bg-gray-800 px-5 text-sm font-semibold text-white hover:bg-gray-700">
          <span className="hidden sm:inline">Search</span>
          <FiSearch className="sm:hidden" />
        </button>
      </form>

      {open && term && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-xl border bg-white shadow-2xl">
          {isFetching && results.length === 0 && (
            <p className="p-4 text-center text-sm text-gray-500">Searching...</p>
          )}
          {!isFetching && results.length === 0 && (
            <p className="p-4 text-center text-sm text-gray-500">Koi product nahi mila</p>
          )}
          {results.map((p) => (
            <Link key={p.id} to={`/products/${p.slug}`}
              onClick={() => { setOpen(false); setQ(""); }}
              className="flex items-center gap-3 border-b p-3 last:border-b-0 hover:bg-gray-50">
              <img src={p.imageUrl} alt="" className="h-14 w-14 rounded-lg bg-gray-100 object-contain" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{p.name}</p>
                <p className="text-xs text-gray-500">{p.brand}</p>
              </div>
              <span className="text-sm font-bold">{inr(p.discountPrice ?? p.price)}</span>
            </Link>
          ))}
          {results.length > 0 && (
            <button onMouseDown={(e) => { e.preventDefault(); goListing(q.trim(), cat); }}
              className="w-full bg-gray-50 p-3 text-sm font-semibold hover:underline">
              View all results →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Icon + label link ---------- */
function NavIcon({ to, icon: Icon, label, badge, active }) {
  return (
    <Link to={to}
      className={`flex flex-col items-center rounded-xl px-3 py-2 transition hover:bg-gray-200 ${active ? "bg-gray-200" : ""}`}>
      <div className="relative">
        <Icon className={`mb-1 text-2xl ${active ? "text-black" : "text-gray-700"}`} />
        {badge > 0 && (
          <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow">
            {badge > 9 ? "9+" : badge}
          </span>
        )}
      </div>
      <span className={`text-xs font-semibold ${active ? "font-bold text-black" : "text-gray-600"}`}>{label}</span>
    </Link>
  );
}

/* ---------- Profile dropdown (desktop) ---------- */
function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const row = "flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100";
  const ico = "flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100";

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)}
        className={`flex flex-col items-center rounded-xl px-3 py-2 hover:bg-gray-200 ${pathname.startsWith("/profile") ? "bg-gray-200" : ""}`}>
        <FiUser className="mb-1 text-2xl text-gray-700" />
        <span className="text-xs font-semibold text-gray-600">Profile</span>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border bg-white py-2 shadow-2xl">
          <div className="border-b bg-gray-50 px-4 py-3">
            <p className="text-sm font-semibold">Welcome, {user.name}!</p>
            <p className="truncate text-xs text-gray-600">{user.email}</p>
          </div>
          <Link to="/profile" className={row} onClick={() => setOpen(false)}>
            <span className={ico}><FiUser /></span><span className="font-medium">My Profile</span>
          </Link>
          <Link to="/orders" className={row} onClick={() => setOpen(false)}>
            <span className={ico}><FiShoppingBag /></span><span className="font-medium">Order History</span>
          </Link>
          <Link to="/addresses" className={row} onClick={() => setOpen(false)}>
            <span className={ico}><FiHome /></span><span className="font-medium">Addresses</span>
          </Link>
          <div className="my-1 border-t" />
          <button onClick={() => { setOpen(false); onLogout(); }}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-red-600 hover:bg-red-50">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50"><FiLogOut /></span>
            <span className="font-medium">Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- Mobile drawer ---------- */
function MobileDrawer({ open, onClose, user, categories, cartCount, onLogout }) {
  const { pathname } = useLocation();
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
    return () => { document.body.style.overflow = "auto"; };
  }, [open]);
  if (!open) return null;

  const item = (to, Icon, label, badge) => (
    <Link to={to} onClick={onClose}
      className={`flex items-center gap-3 rounded-xl px-4 py-3 ${pathname === to ? "bg-gray-200 font-semibold" : "hover:bg-gray-50"}`}>
      <span className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
        <Icon />
        {badge > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {badge > 9 ? "9+" : badge}
          </span>
        )}
      </span>
      {label}
    </Link>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose}>
      <div className="absolute right-0 top-0 h-screen w-4/5 max-w-sm overflow-y-auto bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-5 py-4">
          <h2 className="text-xl font-bold">Menu</h2>
          <button onClick={onClose} aria-label="Close"><FiX className="text-2xl" /></button>
        </div>

        <div className="space-y-6 p-5">
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">Shop</h3>
            <Link to="/products" onClick={onClose} className="block rounded-xl px-4 py-3 text-sm font-medium hover:bg-gray-50">All shoes</Link>
            {["MEN", "WOMEN", "KIDS"].map((g) => (
              <Link key={g} to={`/products?gender=${g}`} onClick={onClose}
                className="block rounded-xl px-4 py-3 text-sm font-medium hover:bg-gray-50">
                {g[0] + g.slice(1).toLowerCase()}
              </Link>
            ))}
          </div>

          {categories?.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">Categories</h3>
              {categories.map((c) => (
                <Link key={c.id} to={`/products?category=${c.slug}`} onClick={onClose}
                  className="block rounded-xl px-4 py-3 text-sm font-medium hover:bg-gray-50">{c.name}</Link>
              ))}
            </div>
          )}

          <div className="border-t pt-6">
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">Account</h3>
            {user ? (
              <>
                {item("/profile", FiUser, "My Profile")}
                {item("/orders", FiShoppingBag, "Order History")}
                {item("/cart", FiShoppingCart, "Cart", cartCount)}
                {item("/wishlist", FiHeart, "Wishlist")}
                {item("/addresses", FiHome, "Addresses")}
                {item("/help/faq", FiMessageSquare, "Support")}
                <button onClick={() => { onClose(); onLogout(); }}
                  className="mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-red-600 hover:bg-red-50">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50"><FiLogOut /></span>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" onClick={onClose}
                className="flex items-center gap-3 rounded-xl bg-gray-800 px-4 py-3 text-white">
                <FiUser className="text-xl" /><span className="font-semibold">Login / Sign Up</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Layout ---------- */
export default function StoreLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const [drawer, setDrawer] = useState(false);

  const { data: categories } = useQuery({ queryKey: ["store-categories"], queryFn: fetchCategories });
  const { data: cart } = useQuery({ queryKey: ["cart"], queryFn: getCart, enabled: !!user });
  const cartCount = cart?.totalItems ?? 0;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const width = isHome ? "max-w-[1600px]" : "max-w-7xl";

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 shadow-sm backdrop-blur-md">
        {/* Mobile */}
        <div className="md:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Link to="/" className="flex items-center gap-3">
              <span className="rounded-xl bg-gray-800 p-2"><FiShoppingBag className="text-2xl text-white" /></span>
              <span className="text-2xl font-bold text-gray-800">ShoeStore</span>
            </Link>
            <button onClick={() => setDrawer(true)} aria-label="Menu" className="rounded-xl p-2.5 hover:bg-gray-100">
              <FiMenu className="text-2xl" />
            </button>
          </div>
          <div className="px-4 pb-3">
            <SearchBox categories={categories} showCategory={false} />
          </div>
        </div>

        {/* Tablet + Desktop */}
        <div className={`mx-auto hidden items-center justify-between gap-6 px-4 py-3 md:flex lg:px-8 ${width}`}>
          <Link to="/" className="flex shrink-0 items-center gap-3">
            <span className="rounded-xl bg-gray-800 p-3 transition hover:scale-105"><FiShoppingBag className="text-3xl text-white" /></span>
            <span className="hidden text-3xl font-bold text-gray-800 lg:block">ShoeStore</span>
          </Link>

          <SearchBox categories={categories} className="max-w-2xl flex-1" />

          <div className="flex shrink-0 items-center gap-1">
            <NavIcon to="/" icon={FiHome} label="Home" active={pathname === "/"} />
            <NavIcon to="/help/faq" icon={FiMessageSquare} label="Support" active={pathname.startsWith("/help")} />
            {user ? (
              <>
                <NavIcon to="/wishlist" icon={FiHeart} label="Wishlist" active={pathname === "/wishlist"} />
                <NavIcon to="/cart" icon={FiShoppingCart} label="My Cart" badge={cartCount} active={pathname === "/cart"} />
                <ProfileMenu user={user} onLogout={handleLogout} />
              </>
            ) : (
              <>
                <NavIcon to="/cart" icon={FiShoppingCart} label="My Cart" active={pathname === "/cart"} />
                <Link to="/login"
                  className="ml-2 flex items-center gap-2 rounded-xl bg-gray-800 px-5 py-3 font-semibold text-white shadow hover:bg-gray-700">
                  <FiUser /> Login
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} user={user}
        categories={categories} cartCount={cartCount} onLogout={handleLogout} />

      <main className={isHome ? "w-full flex-1" : `mx-auto w-full flex-1 px-4 py-6 ${width}`}>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}