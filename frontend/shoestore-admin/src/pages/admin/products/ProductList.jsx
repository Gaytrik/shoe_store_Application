import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { listProducts, deleteProduct, setProductStatus } from "../../../api/productApi";
import { getErrorMessage } from "../../../api/axiosClient";

export default function ProductList() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ["products", search, status, page],
    queryFn: () =>
      listProducts({ search: search || undefined, status: status || undefined, page, size: 10 }),
    placeholderData: (prev) => prev,
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["products"] });
  const onError = (e) => toast.error(getErrorMessage(e));

  const remove = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      toast.success("Product deleted");
      refresh();
    },
    onError,
  });
  const toggle = useMutation({
    mutationFn: ({ id, status }) => setProductStatus(id, status),
    onSuccess: refresh,
    onError,
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link
          to="/admin/products/create"
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white"
        >
          <Plus size={18} /> Add Product
        </Link>
      </div>

      <div className="mb-4 flex gap-3">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          placeholder="Search name or brand"
          className="w-64 rounded-lg border bg-white p-2.5"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
          className="rounded-lg border bg-white p-2.5"
        >
          <option value="">All status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3">Image</th>
              <th className="p-3">Name</th>
              <th className="p-3">Brand</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td className="p-4" colSpan={7}>Loading...</td></tr>
            )}
            {data?.content.length === 0 && (
              <tr><td className="p-4 text-gray-500" colSpan={7}>No products found</td></tr>
            )}
            {data?.content.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3">
                  {p.primaryImageUrl ? (
                    <img
                      src={p.primaryImageUrl}
                      alt={p.name}
                      loading="lazy"
                      className="h-12 w-12 rounded object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded bg-gray-200" />
                  )}
                </td>
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3">{p.brand}</td>
                <td className="p-3">
                  ₹{p.discountPrice ?? p.price}
                  {p.discountPrice != null && (
                    <span className="ml-1 text-xs text-gray-400 line-through">₹{p.price}</span>
                  )}
                </td>
                <td className="p-3">{p.totalStock}</td>
                <td className="p-3">
                  <button
                    onClick={() =>
                      toggle.mutate({
                        id: p.id,
                        status: p.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
                      })
                    }
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      p.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {p.status}
                  </button>
                </td>
                <td className="space-x-3 p-3 text-right">
                  <Link to={`/admin/products/${p.id}/edit`} className="inline-block text-indigo-600">
                    <Pencil size={18} />
                  </Link>
                  <button
                    className="text-red-600"
                    onClick={() => confirm(`Delete "${p.name}"?`) && remove.mutate(p.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
            className="rounded border bg-white px-3 py-1 disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-sm">
            Page {page + 1} of {data.totalPages}
          </span>
          <button
            disabled={data.last}
            onClick={() => setPage((p) => p + 1)}
            className="rounded border bg-white px-3 py-1 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}