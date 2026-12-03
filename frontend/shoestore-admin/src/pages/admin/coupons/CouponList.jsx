import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { listCoupons, setCouponStatus, deleteCoupon } from "../../../api/couponApi";
import { getErrorMessage } from "../../../api/axiosClient";

const today = () => new Date().toISOString().slice(0, 10);

function state(c) {
  if (c.status !== "ACTIVE") return { text: "Inactive", cls: "bg-gray-200 text-gray-600" };
  const t = today();
  if (t < c.startDate) return { text: "Scheduled", cls: "bg-yellow-100 text-yellow-700" };
  if (t > c.endDate) return { text: "Expired", cls: "bg-red-100 text-red-700" };
  if (c.totalUsageLimit != null && c.usedCount >= c.totalUsageLimit)
    return { text: "Limit reached", cls: "bg-orange-100 text-orange-700" };
  return { text: "Live", cls: "bg-green-100 text-green-700" };
}

export default function CouponList() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const { data, isLoading } = useQuery({
    queryKey: ["coupons", page],
    queryFn: () => listCoupons({ page, size: 10 }),
    placeholderData: (prev) => prev,
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["coupons"] });
  const onError = (e) => toast.error(getErrorMessage(e));

  const toggle = useMutation({
    mutationFn: ({ id, status }) => setCouponStatus(id, status),
    onSuccess: refresh,
    onError,
  });
  const remove = useMutation({
    mutationFn: deleteCoupon,
    onSuccess: (msg) => {
      toast.success(msg);
      refresh();
    },
    onError,
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <Link
          to="/admin/coupons/create"
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white"
        >
          <Plus size={18} /> Add Coupon
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Discount</th>
              <th className="p-3">Min order</th>
              <th className="p-3">Validity</th>
              <th className="p-3">Used</th>
              <th className="p-3">State</th>
              <th className="p-3">Active</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td className="p-4" colSpan={8}>Loading...</td></tr>}
            {data?.content.length === 0 && (
              <tr><td className="p-4 text-gray-500" colSpan={8}>No coupons yet</td></tr>
            )}
            {data?.content.map((c) => {
              const s = state(c);
              return (
                <tr key={c.id} className="border-t">
                  <td className="p-3">
                    <p className="font-mono font-semibold">{c.code}</p>
                    <p className="text-xs text-gray-500">{c.title}</p>
                    {c.firstOrderOnly && <span className="text-xs text-indigo-600">First order only</span>}
                    {c.visibility === "HIDDEN" && <span className="ml-2 text-xs text-gray-500">Hidden</span>}
                  </td>
                  <td className="p-3">
                    {c.type === "PERCENT" ? `${c.value}%` : `₹${c.value}`}
                    {c.type === "PERCENT" && c.maxDiscount != null && (
                      <span className="block text-xs text-gray-500">max ₹{c.maxDiscount}</span>
                    )}
                  </td>
                  <td className="p-3">₹{c.minOrderAmount}</td>
                  <td className="p-3 text-xs text-gray-600">{c.startDate} to {c.endDate}</td>
                  <td className="p-3">{c.usedCount}{c.totalUsageLimit != null && ` / ${c.totalUsageLimit}`}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${s.cls}`}>{s.text}</span>
                  </td>
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={c.status === "ACTIVE"}
                      onChange={() =>
                        toggle.mutate({ id: c.id, status: c.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" })
                      }
                    />
                  </td>
                  <td className="space-x-3 p-3 text-right">
                    <Link to={`/admin/coupons/${c.id}/edit`} className="inline-block text-indigo-600">
                      <Pencil size={18} />
                    </Link>
                    <button
                      className="text-red-600"
                      onClick={() => confirm(`Delete ${c.code}?`) && remove.mutate(c.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="rounded border bg-white px-3 py-1 disabled:opacity-50">Prev</button>
          <span className="text-sm">Page {page + 1} of {data.totalPages}</span>
          <button disabled={data.last} onClick={() => setPage((p) => p + 1)} className="rounded border bg-white px-3 py-1 disabled:opacity-50">Next</button>
        </div>
      )}
    </div>
  );
}