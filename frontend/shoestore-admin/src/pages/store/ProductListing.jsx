import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchCategories, fetchProducts } from "../../api/storeApi";
import ProductCard from "../../components/store/ProductCard";

export default function ProductListing() {
  const [params, setParams] = useSearchParams();
  const get = (k) => params.get(k) || "";
  const page = Number(get("page") || 0);

  const set = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    if (k !== "page") next.delete("page");
    setParams(next);
  };

  const query = {
    search: get("search") || undefined,
    category: get("category") || undefined,
    gender: get("gender") || undefined,
    size: get("size") || undefined,
    color: get("color") || undefined,
    minPrice: get("minPrice") || undefined,
    maxPrice: get("maxPrice") || undefined,
    sort: get("sort") || "newest",
    page,
    size_: 12,
  };

  const { data: cats } = useQuery({ queryKey: ["store-categories"], queryFn: fetchCategories });
  const { data, isLoading } = useQuery({
    queryKey: ["store-products", query],
    queryFn: () => fetchProducts(query),
    placeholderData: (prev) => prev,
  });

  const box = "rounded-lg border bg-white p-2 text-sm";

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">
        {get("search") ? `Results for "${get("search")}"` : "All shoes"}
      </h1>

      <div className="mb-6 flex flex-wrap gap-3">
        <select className={box} value={get("category")} onChange={(e) => set("category", e.target.value)}>
          <option value="">All categories</option>
          {cats?.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <select className={box} value={get("gender")} onChange={(e) => set("gender", e.target.value)}>
          <option value="">All genders</option>
          <option value="MEN">Men</option>
          <option value="WOMEN">Women</option>
          <option value="UNISEX">Unisex</option>
          <option value="KIDS">Kids</option>
        </select>
        <input className={`${box} w-24`} placeholder="Size (UK 7)" defaultValue={get("size")}
          onBlur={(e) => set("size", e.target.value.trim())} />
        <input className={`${box} w-24`} placeholder="Color" defaultValue={get("color")}
          onBlur={(e) => set("color", e.target.value.trim())} />
        <input className={`${box} w-24`} type="number" placeholder="Min ₹" defaultValue={get("minPrice")}
          onBlur={(e) => set("minPrice", e.target.value)} />
        <input className={`${box} w-24`} type="number" placeholder="Max ₹" defaultValue={get("maxPrice")}
          onBlur={(e) => set("maxPrice", e.target.value)} />
        <select className={box} value={get("sort") || "newest"} onChange={(e) => set("sort", e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <button onClick={() => setParams(get("search") ? { search: get("search") } : {})}
          className="text-sm text-indigo-600">Clear filters</button>
      </div>

      {isLoading && <p>Loading...</p>}
      {data?.content.length === 0 && <p className="text-gray-500">Koi product nahi mila.</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {data?.content.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-6 flex items-center gap-3">
          <button disabled={page === 0} onClick={() => set("page", String(page - 1))}
            className="rounded border px-3 py-1 disabled:opacity-50">Prev</button>
          <span className="text-sm">Page {page + 1} of {data.totalPages}</span>
          <button disabled={data.last} onClick={() => set("page", String(page + 1))}
            className="rounded border px-3 py-1 disabled:opacity-50">Next</button>
        </div>
      )}
    </div>
  );
}