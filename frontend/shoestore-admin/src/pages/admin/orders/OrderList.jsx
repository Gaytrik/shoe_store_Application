import { Fragment, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { listOrders, setOrderStatus } from "../../../api/orderApi";
import { getErrorMessage } from "../../../api/axiosClient";
import StatusBadge from "../../../components/store/StatusBadge";

const NEXT = {
  PLACED: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export default function OrderList() {
  const qc = useQueryClient();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-orders", status, page],
    queryFn: () => listOrders({ status: status || undefined, page, size: 10 }),
    placeholderData: (prev) => prev,
  });

  const change = useMutation({
    mutationFn: ({ id, next }) => setOrderStatus(id, next),
    onSuccess: () => {
      toast.success("Status updated");
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Orders</h1>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}
          className="rounded-lg border bg-white p-2.5 text-sm">
          <option value="">All status</option>
          {Object.keys(NEXT).map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Total</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
              <th className="p-3">Update</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td className="p-4" colSpan={6}>Loading...</td></tr>}
            {data?.content.length === 0 && <tr><td className="p-4 text-gray-500" colSpan={6}>No orders</td></tr>}
            {data?.content.map((o) => (
              <Fragment key={o.id}>
                <tr className="border-t">
                  <td className="p-3">
                    <button className="font-mono text-indigo-600" onClick={() => setOpen(open === o.id ? null : o.id)}>
                      {o.orderNumber}
                    </button>
                    <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleString()}</p>
                  </td>
                  <td className="p-3">{o.userEmail}</td>
                  <td className="p-3">₹{o.total}</td>
                  <td className="p-3 text-xs">{o.paymentMethod}<br />{o.paymentStatus}</td>
                  <td className="p-3"><StatusBadge status={o.status} /></td>
                  <td className="space-x-2 p-3">
                    {NEXT[o.status].length === 0 && <span className="text-xs text-gray-400">Final</span>}
                    {NEXT[o.status].map((n) => (
                      <button key={n} disabled={change.isPending}
                        onClick={() => (n !== "CANCELLED" || confirm("Order cancel karna hai? Stock wapas aayega.")) && change.mutate({ id: o.id, next: n })}
                        className={`rounded border px-2 py-1 text-xs ${n === "CANCELLED" ? "border-red-400 text-red-600" : "border-indigo-400 text-indigo-600"}`}>
                        {n}
                      </button>
                    ))}
                  </td>
                </tr>
                {open === o.id && (
                  <tr className="bg-gray-50">
                    <td colSpan={6} className="p-4 text-sm">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          {o.items.map((i) => (
                            <div key={i.variantId} className="flex items-center gap-3">
                              <img src={i.imageUrl} alt="" className="h-12 w-12 rounded object-cover" />
                              <p>{i.name} <span className="text-gray-500">({i.color}, {i.size}) x{i.quantity}</span>
                                <span className="block font-mono text-xs text-gray-400">{i.sku}</span></p>
                            </div>
                          ))}
                        </div>
                        <div>
                          <p className="font-medium">{o.shippingAddress.fullName} · {o.shippingAddress.phone}</p>
                          <p className="text-gray-600">
                            {o.shippingAddress.line1}{o.shippingAddress.line2 && `, ${o.shippingAddress.line2}`}, {o.shippingAddress.city}, {o.shippingAddress.state} - {o.shippingAddress.pincode}
                          </p>
                          <p className="mt-2 text-xs text-gray-500">
                            Subtotal ₹{o.subtotal} · Discount ₹{o.discount}{o.couponCode && ` (${o.couponCode})`} · Delivery ₹{o.deliveryCharge}
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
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