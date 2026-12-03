import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { fetchCategories } from "../../api/storeApi";

// Apne real links yahan daalo
// WhatsApp: https://wa.me/91XXXXXXXXXX (country code ke saath, + aur space ke bina)
const SOCIAL = [
  { name: "WhatsApp", href: "https://wa.me/919876543210", icon: FaWhatsapp, hover: "hover:bg-green-500" },
  { name: "Instagram", href: "https://instagram.com/yourstore", icon: FaInstagram, hover: "hover:bg-pink-500" },
  { name: "Facebook", href: "https://facebook.com/yourstore", icon: FaFacebookF, hover: "hover:bg-blue-600" },
  { name: "X (Twitter)", href: "https://x.com/yourstore", icon: FaXTwitter, hover: "hover:bg-black" },
];

const link = "block text-sm text-gray-600 hover:text-indigo-600";
const head = "mb-3 text-sm font-semibold text-gray-900";

export default function Footer() {
  const { data: cats } = useQuery({ queryKey: ["store-categories"], queryFn: fetchCategories });

  return (
    <footer className="mt-10 border-t bg-gray-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-1">
          <Link to="/" className="text-xl font-bold text-indigo-600">ShoeStore</Link>
          <p className="mt-3 text-sm text-gray-600">
            Running, sneakers aur formal shoes, sahi size aur sahi daam par.
          </p>
          <div className="mt-4 flex gap-3">
            {SOCIAL.map(({ name, href, icon: Icon, hover }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                title={name}
                className={`flex h-9 w-9 items-center justify-center rounded-full bg-gray-700 text-white transition ${hover}`}
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className={head}>Shop</h3>
          <Link to="/products" className={link}>All shoes</Link>
          <Link to="/products?sort=newest" className={link}>New arrivals</Link>
          <Link to="/products?gender=MEN" className={link}>Men</Link>
          <Link to="/products?gender=WOMEN" className={link}>Women</Link>
          <Link to="/products?gender=KIDS" className={link}>Kids</Link>
        </div>

        <div>
          <h3 className={head}>Categories</h3>
          {cats?.length === 0 && <p className="text-sm text-gray-400">Coming soon</p>}
          {cats?.map((c) => (
            <Link key={c.id} to={`/products?category=${c.slug}`} className={link}>{c.name}</Link>
          ))}
        </div>

        <div>
          <h3 className={head}>Customer support</h3>
          <Link to="/help/contact" className={link}>Contact us</Link>
          <Link to="/help/faq" className={link}>FAQs</Link>
          <Link to="/orders" className={link}>Track your order</Link>
          <Link to="/help/shipping-policy" className={link}>Shipping info</Link>
          <Link to="/help/return-policy" className={link}>Returns & refunds</Link>
        </div>

        <div>
          <h3 className={head}>Policies</h3>
          <Link to="/help/privacy-policy" className={link}>Privacy policy</Link>
          <Link to="/help/terms" className={link}>Terms & conditions</Link>
          <Link to="/help/return-policy" className={link}>Return policy</Link>
          <Link to="/help/shipping-policy" className={link}>Shipping policy</Link>
          <div className="mt-4 space-y-1 text-xs text-gray-500">
            <p className="flex items-center gap-2"><Mail size={14} /> support@shoestore.com</p>
            <p className="flex items-center gap-2"><Phone size={14} /> +91 98765 43210</p>
            <p className="flex items-center gap-2"><MapPin size={14} /> Pune, Maharashtra</p>
          </div>
        </div>
      </div>

      <div className="border-t py-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} ShoeStore. All rights reserved.
      </div>
    </footer>
  );
}