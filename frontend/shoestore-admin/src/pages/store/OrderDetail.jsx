import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { cancelMyOrder, getMyOrder } from "../../api/storeApi";
import { getStoreError } from "../../api/storeClient";
import StatusBadge from "../../components/store/StatusBadge";

export default function OrderDetail() {
  const { id } = useParams();
  const qc = useQueryClient();
  const { data: o, isLoading, isError } = useQuery({
    queryKey: ["order", id],
    queryFn: () => getMyOrder(id),
    retry: false,
  });

  const cancel = useMutation({
    mutationFn: () => cancelMyOrder(id),
    onSuccess: (order) => {
      toast.success("Order cancel ho gaya");
      qc.setQueryData(["order", id], order);
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (e) => toast.error(getStoreError(e)),
  });

  if (isLoading) return <p>Loading...</p>;
  if (isError || !o) return <p>Order nahi mila. <Link to="/orders" className="text-indigo-600">Back</Link></p>;

  const canCancel = o.status === "PLACED" || o.status === "PACKED";
  const a = o.shippingAddress;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/orders" className="text-sm text-indigo-600">← My orders</Link>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-mono text-xl font-bold">{o.orderNumber}</h1>
          <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleString()}</p>
        </div>
        <StatusBadge status={o.status} />
      </div>

      <div className="space-y-3">
        {o.items.map((i) => (
          <div key={i.variantId} className="flex gap-3 rounded-xl border p-3">
            <Link to={`/products/${i.slug}`}>
              <img src={i.imageUrl} alt={i.name} className="h-20 w-20 rounded-lg object-cover" />
            </Link>
            <div className="flex-1 text-sm">
              <p className="font-medium">{i.name}</p>
              <p className="text-gray-500">{i.color} · {i.size} · Qty {i.quantity}</p>
              <p>₹{i.unitPrice} each</p>
            </div>
            <p className="text-sm font-semibold">₹{i.lineTotal}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border p-4 text-sm">
          <h2 className="mb-1 font-semibold">Delivery address</h2>
          <p>{a.fullName} · {a.phone}</p>
          <p className="text-gray-600">{a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} - {a.pincode}</p>
        </div>
        <div className="space-y-1 rounded-xl border p-4 text-sm">
          <h2 className="mb-1 font-semibold">Payment</h2>
          <div className="flex justify-between"><span>Method</span><span>{o.paymentMethod}</span></div>
          <div className="flex justify-between"><span>Status</span><span>{o.paymentStatus}</span></div>
          <div className="flex justify-between border-t pt-1"><span>Subtotal</span><span>₹{o.subtotal}</span></div>
          {o.discount > 0 && (
            <div className="flex justify-between text-green-700"><span>Discount ({o.couponCode})</span><span>-₹{o.discount}</span></div>
          )}
          <div className="flex justify-between"><span>Delivery</span><span>{o.deliveryCharge === 0 ? "Free" : `₹${o.deliveryCharge}`}</span></div>
          <div className="flex justify-between border-t pt-1 font-semibold"><span>Total</span><span>₹{o.total}</span></div>
        </div>
      </div>

      {canCancel && (
        <button disabled={cancel.isPending}
          onClick={() => confirm("Order cancel karna hai?") && cancel.mutate()}
          className="rounded-lg border border-red-500 px-4 py-2 text-sm text-red-600 disabled:opacity-50">
          {cancel.isPending ? "Cancelling..." : "Cancel order"}
        </button>
      )}
    </div>
  );
}