import { useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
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

const LENS = 0.4; // lens image ka 40% hissa dikhata hai (zoom = 2.5x)

function Gallery({ images, name }) {
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 }); // lens ka top-left (0 se 1-LENS)
  const boxRef = useRef(null);

  const count = images.length;
  const current = images[index]?.url;

  const go = (dir) => setIndex((i) => (i + dir + count) % count);

  const onMove = (e) => {
    const r = boxRef.current.getBoundingClientRect();
    const clamp = (v) => Math.min(Math.max(v, 0), 1 - LENS);
    setPos({
      x: clamp((e.clientX - r.left) / r.width - LENS / 2),
      y: clamp((e.clientY - r.top) / r.height - LENS / 2),
    });
  };

  const zoom = 1 / LENS;
  const bgPos = `${(pos.x / (1 - LENS)) * 100}% ${(pos.y / (1 - LENS)) * 100}%`;

  if (count === 0) {
    return <div className="aspect-square rounded-xl bg-gray-100" />;
  }

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row">
      {/* thumbnails */}
      <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
        {images.map((im, i) => (
          <button
            key={im.id}
            onClick={() => setIndex(i)}
            onMouseEnter={() => setIndex(i)}
            className={`h-16 w-16 shrink-0 overflow-hidden rounded-md bg-gray-100 ring-2 transition lg:h-[72px] lg:w-[72px] ${
              i === index ? "ring-black" : "ring-transparent hover:ring-gray-300"
            }`}
          >
            <img src={im.url} alt={im.angle || ""} loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>

      {/* main image + zoom */}
      <div className="relative flex-1">
        <div
          ref={boxRef}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onMouseMove={onMove}
          className="relative aspect-square cursor-crosshair overflow-hidden rounded-md bg-gray-100"
        >
          <img
            src={current}
            alt={images[index]?.altText || name}
            className="h-full w-full object-contain mix-blend-multiply"
            draggable={false}
          />

          {hover && (
            <div
              className="pointer-events-none absolute border border-white/60 bg-white/40"
              style={{
                width: `${LENS * 100}%`,
                height: `${LENS * 100}%`,
                left: `${pos.x * 100}%`,
                top: `${pos.y * 100}%`,
              }}
            />
          )}

          {count > 1 && (
            <div className="absolute bottom-4 right-4 flex gap-2">
              <button
                onClick={() => go(-1)}
                aria-label="Previous image"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow hover:bg-gray-100"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={() => go(1)}
                aria-label="Next image"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow hover:bg-gray-100"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>

        {/* zoom panel: sirf bade screen par, image ke right me */}
        {hover && (
          <div
            className="pointer-events-none absolute left-full top-0 z-30 ml-4 hidden aspect-square w-full border bg-white shadow-lg lg:block"
            style={{
              backgroundImage: `url(${current})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${zoom * 100}% ${zoom * 100}%`,
              backgroundPosition: bgPos,
            }}
          />
        )}
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: p, isLoading, isError } = useQuery({
    queryKey: ["store-product", slug],
    queryFn: () => fetchProduct(slug),
    retry: false,
  });

  const { data: wish } = useQuery({
    queryKey: ["wishlist"],
    queryFn: getWishlist,
    enabled: !!user,
  });

  const [color, setColor] = useState(null);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);

  const wished = !!wish?.some((w) => w.id === p?.id);

  const cartMut = useMutation({
    mutationFn: addToCart,
    onSuccess: (cart) => {
      qc.setQueryData(["cart"], cart);
      toast.success("Cart me add ho gaya");
    },
    onError: (e) => toast.error(getStoreError(e)),
  });

  const wishMut = useMutation({
    mutationFn: () => (wished ? removeWishlist(p.id) : addWishlist(p.id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
    onError: (e) => toast.error(getStoreError(e)),
  });

  const colors = useMemo(
    () => [...new Set((p?.variants ?? []).map((v) => v.color))],
    [p]
  );
  const activeColor = color ?? colors[0] ?? null;

  const sizes = useMemo(
    () => (p?.variants ?? []).filter((v) => v.color === activeColor),
    [p, activeColor]
  );
  const variant = sizes.find((v) => v.size === size) ?? null;

  if (isLoading) return <p>Loading...</p>;
  if (isError || !p) {
    return (
      <div className="py-10 text-center">
        <p className="mb-3 text-gray-600">Product nahi mila.</p>
        <Link to="/products" className="text-indigo-600">Back to shop</Link>
      </div>
    );
  }

  const price = p.discountPrice ?? p.price;
  const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;
  const maxQty = variant ? Math.min(variant.stock, 10) : 1;
  const anyInStock = sizes.some((v) => v.inStock);
  const gender = { MEN: "Men's Shoes", WOMEN: "Women's Shoes", KIDS: "Kids' Shoes", UNISEX: "Unisex Shoes" }[p.gender];
  const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

  const handleAdd = () => {
    if (!variant) return toast.error("Pehle size chuno");
    if (!user) {
      toast("Cart ke liye pehle login karo");
      return navigate("/login");
    }
    cartMut.mutate({ productId: p.id, variantId: variant.id, quantity: qty });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <Gallery images={p.images ?? []} name={p.name} />

      <div className="space-y-5">
        <div>
          {anyInStock && <p className="mb-1 text-sm font-medium text-red-600">Just In</p>}
          <h1 className="text-2xl font-semibold">{p.name}</h1>
          <p className="text-gray-500">
            {gender}
            {p.categoryName && ` · ${p.categoryName}`}
          </p>
          <p className="text-sm text-gray-400">{p.brand}</p>
        </div>

        <div>
          <p className="text-lg font-medium">
            {inr(price)}
            {hasDiscount && (
              <>
                <span className="ml-3 text-base text-gray-400 line-through">{inr(p.price)}</span>
                {p.discountPercent && (
                  <span className="ml-3 text-base text-green-600">{p.discountPercent}% off</span>
                )}
              </>
            )}
          </p>
          <p className="text-sm text-gray-500">Inclusive of all taxes</p>
        </div>

        {colors.length > 1 && (
          <div>
            <p className="mb-2 font-medium">Color: <span className="font-normal">{activeColor}</span></p>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setColor(c);
                    setSize(null);
                    setQty(1);
                  }}
                  className={`rounded-full border px-4 py-1.5 text-sm ${
                    c === activeColor ? "border-black" : "border-gray-300 hover:border-black"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {sizes.length > 0 && (
          <div>
            <p className="mb-3 font-medium">Select Size</p>
            <div className="grid grid-cols-2 gap-2">
              {sizes.map((v) => (
                <button
                  key={v.id}
                  disabled={!v.inStock}
                  onClick={() => {
                    setSize(v.size);
                    setQty(1);
                  }}
                  className={`rounded-md border py-4 text-base transition disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-50 disabled:text-gray-300 disabled:line-through ${
                    v.size === size ? "border-black ring-1 ring-black" : "border-gray-300 hover:border-black"
                  }`}
                >
                  {v.size}
                </button>
              ))}
            </div>
            {variant && variant.stock <= 5 && (
              <p className="mt-2 text-sm text-red-600">Only {variant.stock} left</p>
            )}
          </div>
        )}

        {variant && (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Qty</span>
            <button className="h-9 w-9 rounded-full border" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
            <span className="w-6 text-center">{qty}</span>
            <button className="h-9 w-9 rounded-full border" onClick={() => setQty((q) => Math.min(maxQty, q + 1))}>+</button>
          </div>
        )}

        <div className="space-y-3 pt-2">
          <button
            onClick={handleAdd}
            disabled={!anyInStock || cartMut.isPending}
            className="w-full rounded-full bg-black py-5 text-base font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {!anyInStock ? "Out of stock" : cartMut.isPending ? "Adding..." : "Add to Bag"}
          </button>

          <button
            onClick={() => (user ? wishMut.mutate() : navigate("/login"))}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 py-5 text-base font-medium hover:border-black"
          >
            Favourite
            <Heart size={20} fill={wished ? "currentColor" : "none"} className={wished ? "text-red-500" : ""} />
          </button>
        </div>

        <div className="border-t pt-4">
          <h2 className="mb-1 font-semibold">Description</h2>
          <p className="whitespace-pre-line text-sm text-gray-600">{p.description}</p>
        </div>
      </div>
    </div>
  );
}