import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Plus, X } from "lucide-react";
import toast from "react-hot-toast";
import {
  addToCart,
  addWishlist,
  fetchProduct,
  getWishlist,
  removeWishlist,
} from "../../api/storeApi";
import { getStoreError } from "../../api/storeClient";
import { useAuth } from "../../context/AuthContext";

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

function SizeModal({ slug, onClose }) {
  const qc = useQueryClient();
  const { data: p, isLoading } = useQuery({
    queryKey: ["store-product", slug],
    queryFn: () => fetchProduct(slug),
  });
  const [color, setColor] = useState(null);
  const [size, setSize] = useState(null);

  const colors = useMemo(() => [...new Set((p?.variants ?? []).map((v) => v.color))], [p]);
  const activeColor = color ?? colors[0] ?? null;
  const sizes = useMemo(
    () => (p?.variants ?? []).filter((v) => v.color === activeColor),
    [p, activeColor]
  );
  const variant = sizes.find((v) => v.size === size);

  const add = useMutation({
    mutationFn: () => addToCart({ productId: p.id, variantId: variant.id, quantity: 1 }),
    onSuccess: (cart) => {
      qc.setQueryData(["cart"], cart);
      toast.success("Cart me add ho gaya");
      onClose();
    },
    onError: (e) => toast.error(getStoreError(e)),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-serif text-xl font-bold">Select Size</h3>
          <button onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        {isLoading || !p ? (
          <p>Loading...</p>
        ) : (
          <>
            <div className="mb-4 flex items-center gap-3 rounded-lg border p-2">
              <img src={p.images?.[0]?.url} alt="" className="h-16 w-16 rounded object-cover" />
              <div>
                <p className="text-sm font-medium">{p.name}</p>
                <p className="text-sm text-gray-600">{inr(p.discountPrice ?? p.price)}</p>
              </div>
            </div>

            {colors.length > 1 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => { setColor(c); setSize(null); }}
                    className={`rounded-full border px-3 py-1 text-sm ${c === activeColor ? "border-black" : "border-gray-300"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}

            <p className="mb-2 text-sm font-medium uppercase">Size</p>
            <div className="mb-5 flex flex-wrap gap-2">
              {sizes.length === 0 && <p className="text-sm text-gray-500">Out of stock</p>}
              {sizes.map((v) => (
                <button
                  key={v.id}
                  disabled={!v.inStock}
                  onClick={() => setSize(v.size)}
                  className={`min-w-12 rounded-md border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-300 disabled:line-through ${
                    v.size === size ? "border-black bg-black text-white" : "border-gray-300"
                  }`}
                >
                  {v.size}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button onClick={onClose} className="rounded-lg border py-3">Cancel</button>
              <button
                disabled={!variant || add.isPending}
                onClick={() => add.mutate()}
                className="rounded-lg bg-black py-3 text-white disabled:opacity-50"
              >
                {add.isPending ? "Adding..." : "Add to Cart"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ShopCard({ p }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data: wish } = useQuery({ queryKey: ["wishlist"], queryFn: getWishlist, enabled: !!user });
  const wished = !!wish?.some((w) => w.id === p.id);

  const wishMut = useMutation({
    mutationFn: () => (wished ? removeWishlist(p.id) : addWishlist(p.id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
    onError: (e) => toast.error(getStoreError(e)),
  });

  const needLogin = () => {
    toast("Pehle login karo");
    navigate("/login");
  };

  const price = p.discountPrice ?? p.price;
  const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;

  return (
    <div className="relative flex h-full flex-col rounded-3xl bg-white p-3 shadow-md transition hover:shadow-xl">
      <button
        onClick={() => (user ? wishMut.mutate() : needLogin())}
        aria-label="Wishlist"
        className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow"
      >
        <Heart size={18} className={wished ? "text-red-500" : "text-gray-600"} fill={wished ? "currentColor" : "none"} />
      </button>

      <Link to={`/products/${p.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-50">
          {p.imageUrl && (
            <img src={p.imageUrl} alt={p.name} loading="lazy" className="h-full w-full object-contain p-2" />
          )}
          {!p.inStock && (
            <span className="absolute left-2 top-2 rounded-md bg-gray-800 px-2 py-1 text-xs font-bold text-white">
              OUT OF STOCK
            </span>
          )}
        </div>
      </Link>

      <div className="mt-3 flex items-start justify-between gap-2 px-1">
        <Link to={`/products/${p.slug}`} className="font-serif text-lg font-bold leading-snug">
          {p.name}
        </Link>
        <button
          onClick={() => (user ? setOpen(true) : needLogin())}
          disabled={!p.inStock}
          aria-label="Add to cart"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black text-white disabled:opacity-40"
        >
          <Plus size={18} />
        </button>
      </div>

      <p className="mt-2 px-1 text-xs uppercase tracking-wide text-gray-500">{p.brand}</p>

      <div className="mt-2 flex flex-wrap items-baseline gap-x-2 px-1 pb-2">
        <span className="text-lg font-extrabold">{inr(price)}</span>
        {hasDiscount && (
          <>
            <span className="text-sm text-gray-400 line-through">{inr(p.price)}</span>
            {p.discountPercent && (
              <span className="text-sm font-semibold text-green-600">{p.discountPercent}% OFF</span>
            )}
          </>
        )}
      </div>

      {open && <SizeModal slug={p.slug} onClose={() => setOpen(false)} />}
    </div>
  );
}