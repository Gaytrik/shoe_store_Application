import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle } from "lucide-react";
import { getMyOrder } from "../../api/storeApi";

export default function OrderSuccess() {
  const { id } = useParams();
  const { data: o, isLoading, isError } = useQuery({
    queryKey: ["order", id],
    queryFn: () => getMyOrder(id),
    retry: false,
  });

  if (isLoading) return <p className="py-20 text-center">Loading...</p>;
  if (isError || !o) {
    return (
      <div className="py-20 text-center">
        <p className="mb-3 text-gray-600">Order nahi mila.</p>
        <Link to="/orders" className="text-indigo-600">My orders</Link>
      </div>
    );
  }

  const online = o.paymentMethod === "ONLINE";
  const paid = o.paymentStatus === "PAID";

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 text-center shadow-lg">
        <div className="mb-4 flex justify-center text-green-500"><CheckCircle size={60} /></div>
        <h1 className="mb-2 text-2xl font-bold text-gray-800">Order Placed Successfully!</h1>
        <p className="mb-6 text-gray-600">
          Thank you for your purchase. Your order has been confirmed and will be processed shortly.
        </p>

        <div className="mb-6 space-y-2 rounded-lg bg-gray-50 p-4 text-left">
          <h3 className="mb-2 font-medium text-gray-800">Order Details</h3>
          <p className="text-sm text-gray-600"><span className="font-medium">Order ID:</span> {o.orderNumber}</p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Payment Type:</span> {online ? "Online (Razorpay)" : "Cash on Delivery"}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">{online && paid ? "Amount Paid" : "Amount to be Paid"}:</span>{" "}
            ₹{Math.round(o.total).toLocaleString("en-IN")}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Items:</span> {o.items.reduce((s, i) => s + i.quantity, 0)}
          </p>
        </div>

        <div className="space-y-3">
          <Link to="/" className="block w-full rounded-md bg-black px-4 py-2 font-medium text-white transition-colors hover:bg-gray-800">
            Continue Shopping
          </Link>
          <Link to="/orders" className="block w-full rounded-md border px-4 py-2 font-medium hover:bg-gray-50">
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}