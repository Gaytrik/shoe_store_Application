import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { listLowStock } from "../../../api/productApi";

export default function LowStock() {
  const [threshold, setThreshold] = useState(5);
  const { data, isLoading } = useQuery({
    queryKey: ["low-stock", threshold],
    queryFn: () => listLowStock({ threshold, size: 50 }),
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Low stock products</h1>
        <label className="text-sm">
          Stock &le;{" "}
          <input
            type="number"
            min="0"
            value={threshold}
            onChange={(e) => setThreshold(Math.max(0, Number(e.target.value)))}
            className="w-20 rounded border bg-white p-1"
          />
        </label>
      </div>
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Brand</th>
              <th className="p-3">Total stock</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td className="p-4" colSpan={4}>Loading...</td></tr>}
            {data?.content.length === 0 && <tr><td className="p-4 text-gray-500" colSpan={4}>No low stock products</td></tr>}
            {data?.content.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3">{p.brand}</td>
                <td className="p-3">{p.totalStock}</td>
                <td className="p-3 text-right">
                  <Link to={`/admin/products/${p.id}/edit`} className="text-indigo-600">Update stock</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}