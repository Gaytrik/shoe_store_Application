//import { Link } from "react-router-dom";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { getCart, removeCartItem, updateCartItem } from "../../api/storeApi";
import { getStoreError } from "../../api/storeClient";

export default function Cart() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ["cart"], queryFn: getCart });

  const done = (cart) => qc.setQueryData(["cart"], cart);
  const onError = (e) => {
    toast.error(getStoreError(e));
    qc.invalidateQueries({ queryKey: ["cart"] });
  };

  const update = useMutation({
    mutationFn: ({ variantId, quantity }) => updateCartItem(variantId, quantity),
    onSuccess: done,
    onError,
  });
  const remove = useMutation({ mutationFn: removeCartItem, onSuccess: done, onError });

  if (isLoading) return <p>Loading...</p>;
  const items = data?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="mb-3 text-gray-600">Aapka cart khali hai.</p>
        <Link to="/products" className="text-indigo-600">Shopping shuru karo</Link>
      </div>
    );
  }

  const hasUnavailable = items.some((i) => !i.available);

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="space-y-4 md:col-span-2">
        <h1 className="text-2xl font-bold">Cart</h1>
        {items.map((i) => (
          <div key={i.variantId} className="flex gap-4 rounded-xl border p-3">
            <Link to={`/products/${i.slug}`}>
              <img src={i.imageUrl} alt={i.name} className="h-24 w-24 rounded-lg object-cover" />
            </Link>
            <div className="flex-1">
              <p className="font-medium">{i.name}</p>
              <p className="text-sm text-gray-500">{i.color} · {i.size}</p>
              <p className="text-sm font-semibold">₹{i.unitPrice}</p>
              {!i.available && (
                <p className="text-xs text-red-600">
                  {i.stock === 0 ? "Out of stock" : `Only ${i.stock} left. Quantity kam karo`}
                </p>
              )}
              <div className="mt-2 flex items-center gap-2">
                <button className="h-7 w-7 rounded border disabled:opacity-40" disabled={i.quantity <= 1}
                  onClick={() => update.mutate({ variantId: i.variantId, quantity: i.quantity - 1 })}>-</button>
                <span className="w-6 text-center">{i.quantity}</span>
                <button className="h-7 w-7 rounded border disabled:opacity-40"
                  disabled={i.quantity >= Math.min(i.stock, 10)}
                  onClick={() => update.mutate({ variantId: i.variantId, quantity: i.quantity + 1 })}>+</button>
              </div>
            </div>
            <div className="flex flex-col items-end justify-between">
              <button className="text-red-600" onClick={() => remove.mutate(i.variantId)}><Trash2 size={18} /></button>
              <p className="font-semibold">₹{i.lineTotal}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="h-fit space-y-3 rounded-xl border p-4">
        <h2 className="font-semibold">Order summary</h2>
        <div className="flex justify-between text-sm"><span>Items</span><span>{data.totalItems}</span></div>
        <div className="flex justify-between font-semibold"><span>Subtotal</span><span>₹{data.subtotal}</span></div>
        <p className="text-xs text-gray-500">Coupon aur delivery checkout par lagega.</p>
        <button disabled={hasUnavailable}
          className="w-full rounded-lg bg-indigo-600 py-2.5 text-white disabled:opacity-50"
          onClick={() => navigate("/checkout")}>
          Proceed to checkout
        </button>
        {hasUnavailable && <p className="text-xs text-red-600">Unavailable items hatao ya quantity kam karo.</p>}
      </div>
    </div>
  );
}