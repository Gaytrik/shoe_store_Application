import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchBanners, fetchCategories, fetchProducts } from "../../api/storeApi";
import ShopCard from "../../components/store/ShopCard";
import womenImg from "../../assets/women.jpg";
import menImg from "../../assets/men.jpg";
import kidsImg from "../../assets/kids.jpg";

const GENDERS = [
  { label: "Men", value: "MEN", image: menImg, tone: "from-blue-600 to-blue-900" },
  { label: "Women", value: "WOMEN", image: womenImg, tone: "from-pink-500 to-rose-800" },
  { label: "Kids", value: "KIDS", image: kidsImg, tone: "from-amber-400 to-orange-600" },
];

const TABS = [
  { key: "all", label: "Recommend For You", min: 0 },
  { key: "30", label: "30% OFF", min: 30 },
  { key: "50", label: "50% OFF", min: 50 },
  { key: "70", label: "70% OFF", min: 70 },
];

const wrap = "mx-auto w-full max-w-[1600px] px-4 sm:px-8";

function SectionTitle({ title, to, toLabel = "VIEW ALL ›" }) {
  return (
    <div className="mb-6 flex items-end justify-between">
      <div>
        <h2 className="font-serif text-3xl font-bold">{title}</h2>
        <div className="mt-2 h-1 w-40 rounded-full bg-sky-500" />
      </div>
      {to && <Link to={to} className="text-sm font-bold">{toLabel}</Link>}
    </div>
  );
}

function BannerSlider({ position = "HOME_TOP", tall = true, boxed = false }) {
  const { data } = useQuery({
    queryKey: ["banners", position],
    queryFn: () => fetchBanners(position),
  });
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!data || data.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % data.length), 4000);
    return () => clearInterval(t);
  }, [data]);

  if (!data || data.length === 0) return null;
  const b = data[i % data.length];
  const height = tall ? "h-56 sm:h-80 lg:h-[480px]" : "h-32 sm:h-44 lg:h-60";
  const img = (
    <img src={b.imageUrl} alt={b.title}
      className={`${height} w-full object-cover ${boxed ? "rounded-xl" : ""}`} />
  );

  return (
    <div className={`relative mb-12 w-full ${boxed ? wrap : ""}`}>
      {b.linkUrl ? <Link to={b.linkUrl}>{img}</Link> : img}
      {data.length > 1 && (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {data.map((_, n) => (
            <button key={n} onClick={() => setI(n)} aria-label={`Banner ${n + 1}`}
              className={`h-2.5 w-2.5 rounded-full ${n === i % data.length ? "bg-white" : "bg-white/50"}`} />
          ))}
        </div>
      )}
    </div>
  );
}

function GenderCards() {
  return (
    <section className={`${wrap} mb-14`}>
      <SectionTitle title="Explore" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {GENDERS.map((g) => (
          <Link key={g.value} to={`/products?gender=${g.value}`}
            className={`group relative block h-56 overflow-hidden rounded-2xl bg-gradient-to-br ${g.tone} sm:h-80`}>
            <img src={g.image} alt={g.label} loading="lazy"
              onError={(e) => (e.currentTarget.style.display = "none")}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-4 text-white">
              <p className="font-serif text-3xl font-bold">{g.label}</p>
              <p className="text-sm group-hover:underline">Shop now →</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const [tab, setTab] = useState("all");

  const { data: cats } = useQuery({ queryKey: ["store-categories"], queryFn: fetchCategories });
  const { data: latest, isLoading } = useQuery({
    queryKey: ["home-latest"],
    queryFn: () => fetchProducts({ size_: 8, sort: "newest" }),
  });
  const { data: pool } = useQuery({
    queryKey: ["home-suggest"],
    queryFn: () => fetchProducts({ size_: 48, sort: "newest" }),
  });

  const min = TABS.find((t) => t.key === tab).min;
  const suggested = (pool?.content ?? [])
    .filter((p) => (p.discountPercent ?? 0) >= min && (min > 0 || true))
    .slice(0, 10);

  return (
    <div>
      <BannerSlider />

      {/* Top selling / new arrivals */}
      <section className={`${wrap} mb-14`}>
        <SectionTitle title="New arrivals" to="/products" />
        {isLoading && <p>Loading...</p>}
        {latest?.content.length === 0 && (
          <p className="text-gray-500">Abhi koi product available nahi hai.</p>
        )}
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
          {latest?.content.map((p) => <ShopCard key={p.id} p={p} />)}
        </div>
      </section>

      <GenderCards />

      {cats?.length > 0 && (
        <section className={`${wrap} mb-14`}>
          <SectionTitle title="Shop by category" />
          <div className="flex flex-wrap gap-3">
            {cats.map((c) => (
              <Link key={c.id} to={`/products?category=${c.slug}`}
                className="rounded-full border px-5 py-2.5 text-sm font-medium hover:bg-black hover:text-white">
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <BannerSlider position="HOME_MIDDLE" tall={false} boxed />

      {/* Suggest for you */}
      <section className={`${wrap} pb-12`}>
        <SectionTitle title="suggest for you" to="/products" />
        <div className="mb-6 flex flex-wrap gap-3">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`border px-5 py-3 text-sm font-medium ${
                tab === t.key ? "border-black bg-black text-white" : "bg-white hover:border-black"
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {suggested.length === 0 && (
          <p className="text-gray-500">Is filter me abhi koi product nahi hai.</p>
        )}
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-5">
          {suggested.map((p) => <ShopCard key={p.id} p={p} />)}
        </div>
      </section>
    </div>
  );
}