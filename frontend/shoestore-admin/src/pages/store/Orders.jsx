import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { listMyOrders } from "../../api/storeApi";
import StatusBadge from "../../components/store/StatusBadge";

export default function Orders() {
  const [page, setPage] = useState(0);
  const { data, isLoading } = useQuery({
    queryKey: ["orders", page],
    queryFn: () => listMyOrders({ page, size: 10 }),
    placeholderData: (prev) => prev,
  });

  if (isLoading) return <p>Loading...</p>;
  if (!data?.content.length) {
    return (
      <div className="py-10 text-center">
        <p className="mb-3 text-gray-600">Abhi tak koi order nahi.</p>
        <Link to="/products" className="text-indigo-600">Shopping shuru karo</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">My Orders</h1>
      <div className="space-y-3">
        {data.content.map((o) => (
          <Link key={o.id} to={`/orders/${o.id}`} className="block rounded-xl border p-4 hover:bg-gray-50">
            <div className="flex items-center justify-between">
              <p className="font-mono text-sm font-semibold">{o.orderNumber}</p>
              <StatusBadge status={o.status} />
            </div>
            <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleString()}</p>
            <div className="mt-2 flex items-center gap-2">
              {o.items.slice(0, 4).map((i) => (
                <img key={i.variantId} src={i.imageUrl} alt={i.name} className="h-12 w-12 rounded object-cover" />
              ))}
              {o.items.length > 4 && <span className="text-xs text-gray-500">+{o.items.length - 4}</span>}
              <p className="ml-auto font-semibold">₹{o.total}</p>
            </div>
          </Link>
        ))}
      </div>
      {data.totalPages > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="rounded border px-3 py-1 disabled:opacity-50">Prev</button>
          <span className="text-sm">Page {page + 1} of {data.totalPages}</span>
          <button disabled={data.last} onClick={() => setPage((p) => p + 1)} className="rounded border px-3 py-1 disabled:opacity-50">Next</button>
        </div>
      )}
    </div>
  );
}