import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  addVariant,
  updateVariantStock,
  deleteVariant,
  toggleVariantStatus,
} from "../../api/productApi";
import { getErrorMessage } from "../../api/axiosClient";


const empty = { sku: "", color: "", size: "", stock: 0 };

export default function VariantManager({ product }) {
  const qc = useQueryClient();
  const [form, setForm] = useState(empty);
  const variants = product.variants ?? [];

  const refresh = (msg) => () => {
    if (msg) toast.success(msg);
    qc.invalidateQueries({ queryKey: ["product", product.id] });
    qc.invalidateQueries({ queryKey: ["products"] });
  };
  const onError = (e) => toast.error(getErrorMessage(e));

  const add = useMutation({
    mutationFn: () => addVariant(product.id, { ...form, stock: Number(form.stock) }),
    onSuccess: () => {
      setForm(empty);
      refresh("Variant added")();
    },
    onError,
  });
  const stock = useMutation({
    mutationFn: ({ variantId, value }) => updateVariantStock(product.id, variantId, value),
    onSuccess: refresh("Stock updated"),
    onError,
  });
  const remove = useMutation({
    mutationFn: (variantId) => deleteVariant(product.id, variantId),
    onSuccess: refresh("Variant deleted"),
    onError,
  });
  const toggle = useMutation({
    mutationFn: (v) => toggleVariantStatus(product.id, v),
    onSuccess: refresh(),
    onError,
  });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const valid = form.sku.trim() && form.color.trim() && form.size.trim() && Number(form.stock) >= 0;

  return (
    <div className="space-y-4 rounded-xl bg-white p-6 shadow">
      <h2 className="text-lg font-semibold">Variants ({variants.length})</h2>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <input placeholder="SKU (NIKE-AIR-BLK-UK7)" value={form.sku} onChange={set("sku")} className="rounded-lg border p-2" />
        <input placeholder="Color" value={form.color} onChange={set("color")} className="rounded-lg border p-2" />
        <input placeholder="Size (UK 7)" value={form.size} onChange={set("size")} className="rounded-lg border p-2" />
        <input type="number" min="0" placeholder="Stock" value={form.stock} onChange={set("stock")} className="rounded-lg border p-2" />
        <button
          disabled={!valid || add.isPending}
          onClick={() => add.mutate()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {add.isPending ? "Adding..." : "Add variant"}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-2">SKU</th>
              <th className="p-2">Color</th>
              <th className="p-2">Size</th>
              <th className="p-2">Stock</th>
              <th className="p-2">Status</th>
              <th className="p-2 text-right">Delete</th>
            </tr>
          </thead>
          <tbody>
            {variants.length === 0 && (
              <tr><td colSpan={6} className="p-3 text-gray-500">No variants yet</td></tr>
            )}
            {variants.map((v) => (
              <tr key={v.id} className="border-t">
                <td className="p-2 font-mono text-xs">{v.sku}</td>
                <td className="p-2">{v.color}</td>
                <td className="p-2">{v.size}</td>
                <td className="p-2">
                  <input
                    type="number"
                    min="0"
                    defaultValue={v.stock}
                    key={v.stock}
                    onBlur={(e) => {
                      const value = Number(e.target.value);
                      if (value !== v.stock && value >= 0) stock.mutate({ variantId: v.id, value });
                    }}
                    className={`w-20 rounded border p-1 ${v.stock <= 5 ? "border-red-400" : ""}`}
                  />
                </td>
                <td className="p-2">
                  <button
                    onClick={() => toggle.mutate(v)}
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      v.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {v.status}
                  </button>
                </td>
                <td className="p-2 text-right">
                  <button
                    className="text-red-600"
                    onClick={() => confirm("Delete this variant?") && remove.mutate(v.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-500">Stock badalne ke liye number change karke bahar click karo. 5 ya kam stock red dikhta hai.</p>
    </div>
  );
}