import { Link } from "react-router-dom";

export default function ProductCard({ p }) {
  const price = p.discountPrice ?? p.price;
  return (
    <Link to={`/products/${p.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
        {p.imageUrl && (
          <img
            src={p.imageUrl}
            alt={p.name}
            loading="lazy"
            className={`h-full w-full object-cover transition ${p.hoverImageUrl ? "group-hover:opacity-0" : "group-hover:scale-105"}`}
          />
        )}
        {p.hoverImageUrl && (
          <img
            src={p.hoverImageUrl}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition group-hover:opacity-100"
          />
        )}
        {p.discountPercent && (
          <span className="absolute left-2 top-2 rounded bg-red-500 px-2 py-0.5 text-xs text-white">
            {p.discountPercent}% OFF
          </span>
        )}
        {!p.inStock && (
          <span className="absolute inset-x-0 bottom-0 bg-black/60 py-1 text-center text-xs text-white">
            Out of stock
          </span>
        )}
      </div>
      <p className="mt-2 text-xs text-gray-500">{p.brand}</p>
      <p className="truncate text-sm font-medium">{p.name}</p>
      <p className="text-sm">
        <span className="font-semibold">₹{price}</span>
        {p.discountPrice != null && p.discountPrice < p.price && (
          <span className="ml-2 text-xs text-gray-400 line-through">₹{p.price}</span>
        )}
      </p>
    </Link>
  );
}