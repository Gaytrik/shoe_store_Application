
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { getWishlist, removeWishlist } from "../../api/storeApi";
import ProductCard from "../../components/store/ProductCard";

export default function Wishlist() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["wishlist"], queryFn: getWishlist });
  const remove = useMutation({
    mutationFn: removeWishlist,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  if (isLoading) return <p>Loading...</p>;
  if (!data?.length) {
    return (
      <div className="py-10 text-center">
        <p className="mb-3 text-gray-600">Wishlist khali hai.</p>
        <Link to="/products" className="text-indigo-600">Products dekho</Link>
      </div>
    );
  }
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Wishlist</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {data.map((p) => (
          <div key={p.id} className="relative">
            <ProductCard p={p} />
            <button onClick={() => remove.mutate(p.id)}
              className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-500 shadow" title="Remove">
              <Heart size={16} fill="currentColor" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}