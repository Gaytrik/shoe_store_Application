import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  checkoutPreview,
  fetchAvailableCoupons,
  listAddresses,
  placeOrder,
} from "../../api/storeApi";
import { getStoreError } from "../../api/storeClient";
import { payForOrder } from "../../utils/razorpay";

export default function Checkout() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [addressId, setAddressId] = useState(null);
  const [input, setInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [method, setMethod] = useState("COD");

  const { data: addresses } = useQuery({ queryKey: ["addresses"], queryFn: listAddresses });
  const { data: p, isLoading, refetch } = useQuery({
    queryKey: ["checkout", coupon],
    queryFn: () => checkoutPreview(coupon),
  });
  const { data: offers } = useQuery({
    queryKey: ["offers", p?.subtotal],
    queryFn: () => fetchAvailableCoupons(p.subtotal),
    enabled: !!p,
  });

  useEffect(() => {
    if (addresses?.length && !addressId) {
      setAddressId((addresses.find((a) => a.defaultAddress) ?? addresses[0]).id);
    }
  }, [addresses, addressId]);

  const place = useMutation({
    mutationFn: () =>
      placeOrder({ addressId, couponCode: p?.couponCode || null, paymentMethod: method }),
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      qc.invalidateQueries({ queryKey: ["orders"] });
      if (method === "COD") {
        navigate(`/order-success/${order.id}`, { replace: true });
        return;
      }
      payForOrder(order.id, {
        onPaid: () => navigate(`/order-success/${order.id}`, { replace: true }),
        onFail: (msg) => {
          toast.error(`${msg}. Order page se dobara pay kar sakte ho`);
          navigate(`/orders/${order.id}`, { replace: true });
        },
      });
    },
    onError: (e) => {
      toast.error(getStoreError(e));
      refetch();
    },
  });

  const apply = (code) => {
    const c = code.trim().toUpperCase();
    if (!c) return;
    setCoupon(c);
    setInput(c);
  };

  if (isLoading) return <p>Loading...</p>;
  if (!p || p.items.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="mb-3 text-gray-600">Cart khali hai.</p>
        <Link to="/products" className="text-indigo-600">Shopping shuru karo</Link>
      </div>
    );
  }

  const canPlace = addressId && !p.hasUnavailable && !place.isPending;

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="space-y-6 md:col-span-2">
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-semibold">1. Delivery address</h2>
            <Link to="/addresses" className="text-sm text-indigo-600">Naya address / edit</Link>
          </div>
          {addresses?.length === 0 && (
            <p className="rounded-lg border p-4 text-sm text-gray-500">
              Koi address nahi hai. <Link to="/addresses" className="text-indigo-600">Pehle address add karo</Link>.
            </p>
          )}
          <div className="space-y-2">
            {addresses?.map((a) => (
              <label key={a.id}
                className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${addressId === a.id ? "border-indigo-600 bg-indigo-50" : ""}`}>
                <input type="radio" name="addr" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
                <div>
                  <p className="font-medium">{a.fullName} · {a.phone}
                    {a.defaultAddress && <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-xs text-green-700">Default</span>}
                  </p>
                  <p className="text-gray-600">{a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} - {a.pincode}</p>
                </div>
              </label>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">2. Items</h2>
          <div className="space-y-3">
            {p.items.map((i) => (
              <div key={i.variantId} className="flex gap-3 rounded-xl border p-3">
                <img src={i.imageUrl} alt={i.name} className="h-20 w-20 rounded-lg object-cover" />
                <div className="flex-1 text-sm">
                  <p className="font-medium">{i.name}</p>
                  <p className="text-gray-500">{i.color} · {i.size} · Qty {i.quantity}</p>
                  {!i.available && <p className="text-xs text-red-600">{i.problem}</p>}
                </div>
                <p className="text-sm font-semibold">₹{i.lineTotal}</p>
              </div>
            ))}
          </div>
          {p.hasUnavailable && (
            <p className="mt-2 text-sm text-red-600">
              Kuch items available nahi hain. <Link to="/cart" className="underline">Cart me jaake theek karo</Link>.
            </p>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">3. Payment</h2>
          <div className="space-y-2">
            {[
              ["COD", "Cash on Delivery (COD)"],
              ["ONLINE", "Pay online (UPI / Card / Netbanking)"],
            ].map(([v, label]) => (
              <label key={v}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${method === v ? "border-indigo-600 bg-indigo-50" : ""}`}>
                <input type="radio" name="pay" checked={method === v} onChange={() => setMethod(v)} /> {label}
              </label>
            ))}
          </div>
        </section>
      </div>

      <div className="h-fit space-y-4 rounded-xl border p-4">
        <h2 className="font-semibold">Order summary</h2>

        <div>
          <div className="flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Coupon code"
              className="w-full rounded-lg border p-2 text-sm uppercase" />
            <button onClick={() => apply(input)} className="rounded-lg border px-3 text-sm">Apply</button>
          </div>
          {p.couponCode && (
            <p className="mt-1 text-xs text-green-700">
              {p.couponCode} lag gaya.{" "}
              <button className="underline" onClick={() => { setCoupon(""); setInput(""); }}>Hatao</button>
            </p>
          )}
          {p.couponMessage && <p className="mt-1 text-xs text-red-600">{p.couponMessage}</p>}
          {offers?.length > 0 && (
            <div className="mt-2 space-y-1">
              <p className="text-xs text-gray-500">Available offers</p>
              {offers.map((o) => (
                <button key={o.code} disabled={!o.eligible} onClick={() => apply(o.code)}
                  className="block w-full rounded-lg border p-2 text-left text-xs hover:bg-gray-50 disabled:opacity-50">
                  <span className="font-mono font-semibold">{o.code}</span> · {o.title}
                  {!o.eligible && <span className="block text-red-600">{o.reason}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1 border-t pt-3 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>₹{p.subtotal}</span></div>
          {p.discount > 0 && (
            <div className="flex justify-between text-green-700"><span>Discount</span><span>-₹{p.discount}</span></div>
          )}
          <div className="flex justify-between">
            <span>Delivery</span><span>{p.deliveryCharge === 0 ? "Free" : `₹${p.deliveryCharge}`}</span>
          </div>
          {p.deliveryCharge > 0 && (
            <p className="text-xs text-gray-500">₹{p.freeDeliveryAbove} se upar free delivery</p>
          )}
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <span>Total</span><span>₹{p.total}</span>
          </div>
        </div>

        <button disabled={!canPlace} onClick={() => place.mutate()}
          className="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white disabled:opacity-50">
          {place.isPending ? "Placing order..." : method === "ONLINE" ? "Pay & place order" : "Place order"}
        </button>
        {!addressId && <p className="text-xs text-red-600">Delivery address chuno.</p>}
      </div>
    </div>
  );
}