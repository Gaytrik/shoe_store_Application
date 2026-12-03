import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { listBanners, setBannerStatus, deleteBanner } from "../../../api/bannerApi";
import { getErrorMessage } from "../../../api/axiosClient";

const today = () => new Date().toISOString().slice(0, 10);

function liveLabel(b) {
  if (b.status !== "ACTIVE") return { text: "Hidden", cls: "bg-gray-200 text-gray-600" };
  const t = today();
  if (t < b.startDate) return { text: "Scheduled", cls: "bg-yellow-100 text-yellow-700" };
  if (t > b.endDate) return { text: "Expired", cls: "bg-red-100 text-red-700" };
  return { text: "Live", cls: "bg-green-100 text-green-700" };
}

export default function BannerList() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["banners"], queryFn: listBanners });

  const refresh = () => qc.invalidateQueries({ queryKey: ["banners"] });
  const onError = (e) => toast.error(getErrorMessage(e));

  const toggle = useMutation({
    mutationFn: ({ id, status }) => setBannerStatus(id, status),
    onSuccess: refresh,
    onError,
  });
  const remove = useMutation({
    mutationFn: deleteBanner,
    onSuccess: () => {
      toast.success("Banner deleted");
      refresh();
    },
    onError,
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Banners</h1>
        <Link
          to="/admin/banners/create"
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white"
        >
          <Plus size={18} /> Add Banner
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3">Image</th>
              <th className="p-3">Title</th>
              <th className="p-3">Position</th>
              <th className="p-3">Dates</th>
              <th className="p-3">State</th>
              <th className="p-3">Active</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td className="p-4" colSpan={7}>Loading...</td></tr>}
            {data?.length === 0 && <tr><td className="p-4 text-gray-500" colSpan={7}>No banners yet</td></tr>}
            {data?.map((b) => {
              const s = liveLabel(b);
              return (
                <tr key={b.id} className="border-t">
                  <td className="p-3">
                    <img src={b.imageUrl} alt={b.title} loading="lazy" className="h-12 w-24 rounded object-cover" />
                  </td>
                  <td className="p-3 font-medium">{b.title}</td>
                  <td className="p-3">{b.position}</td>
                  <td className="p-3 text-xs text-gray-600">{b.startDate} to {b.endDate}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${s.cls}`}>{s.text}</span>
                  </td>
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={b.status === "ACTIVE"}
                      onChange={() =>
                        toggle.mutate({ id: b.id, status: b.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" })
                      }
                    />
                  </td>
                  <td className="space-x-3 p-3 text-right">
                    <Link to={`/admin/banners/${b.id}/edit`} className="inline-block text-indigo-600">
                      <Pencil size={18} />
                    </Link>
                    <button
                      className="text-red-600"
                      onClick={() => confirm(`Delete "${b.title}"?`) && remove.mutate(b.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}