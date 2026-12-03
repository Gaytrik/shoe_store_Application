import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  listCategories,
  createCategory,
  updateCategory,
  setCategoryStatus,
  deleteCategory,
} from "../../../api/categoryApi";
import { getErrorMessage } from "../../../api/axiosClient";

// "A, B\nC" -> ["A", "B", "C"] (duplicate naam hata deta hai)
const parseNames = (text) => {
  const seen = new Set();
  return text
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter((s) => {
      const key = s.toLowerCase();
      if (!s || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};

export default function CategoryList() {
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => listCategories({ size: 50 }),
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["categories"] });
  const onError = (e) => toast.error(getErrorMessage(e));

  const bulkCreate = useMutation({
    mutationFn: async (names) => {
      const results = await Promise.allSettled(names.map((n) => createCategory(n)));
      return results.map((r, i) => ({
        name: names[i],
        ok: r.status === "fulfilled",
        reason: r.reason,
      }));
    },
    onSuccess: (results) => {
      const ok = results.filter((r) => r.ok).length;
      const failed = results.filter((r) => !r.ok);
      if (ok) toast.success(`${ok} categor${ok === 1 ? "y" : "ies"} added`);
      failed.forEach((r) => toast.error(`${r.name}: ${getErrorMessage(r.reason)}`));
      setText(failed.map((r) => r.name).join(", "));
      refresh();
    },
    onError,
  });

  const rename = useMutation({
    mutationFn: ({ id, name }) => updateCategory(id, name),
    onSuccess: () => {
      toast.success("Category updated");
      setEditId(null);
      refresh();
    },
    onError,
  });

  const toggle = useMutation({
    mutationFn: ({ id, status }) => setCategoryStatus(id, status),
    onSuccess: refresh,
    onError,
  });

  const remove = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      toast.success("Done");
      refresh();
    },
    onError,
  });

  const names = parseNames(text);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Categories</h1>

      <div className="mb-6 space-y-2 rounded-xl bg-white p-4 shadow">
        <label className="block text-sm font-medium">
          Add categories (comma ya nayi line se alag karo)
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder={"Running Shoes, Sneakers, Formal Shoes\nSandals"}
          className="w-full rounded-lg border p-2.5"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={names.length === 0 || bulkCreate.isPending}
            onClick={() => bulkCreate.mutate(names)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
          >
            {bulkCreate.isPending ? "Adding..." : `Add ${names.length || ""} categories`}
          </button>
          {names.length > 0 && (
            <span className="text-xs text-gray-500">{names.join(" | ")}</span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td className="p-4" colSpan={4}>Loading...</td></tr>
            )}
            {data?.content.length === 0 && (
              <tr><td className="p-4 text-gray-500" colSpan={4}>No categories yet</td></tr>
            )}
            {data?.content.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-3 font-medium">
                  {editId === c.id ? (
                    <input
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && editName.trim())
                          rename.mutate({ id: c.id, name: editName });
                        if (e.key === "Escape") setEditId(null);
                      }}
                      className="rounded border p-1"
                    />
                  ) : (
                    c.name
                  )}
                </td>
                <td className="p-3 text-gray-500">{c.slug}</td>
                <td className="p-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      c.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {c.status}
                  </span>
                </td>
                <td className="space-x-3 p-3 text-right">
                  {editId === c.id ? (
                    <>
                      <button
                        className="text-green-700"
                        disabled={!editName.trim()}
                        onClick={() => rename.mutate({ id: c.id, name: editName })}
                      >
                        Save
                      </button>
                      <button className="text-gray-500" onClick={() => setEditId(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="text-indigo-600"
                        onClick={() => {
                          setEditId(c.id);
                          setEditName(c.name);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="text-indigo-600"
                        onClick={() =>
                          toggle.mutate({
                            id: c.id,
                            status: c.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
                          })
                        }
                      >
                        {c.status === "ACTIVE" ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        className="text-red-600"
                        onClick={() => confirm("Delete this category?") && remove.mutate(c.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}