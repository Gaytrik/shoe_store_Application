import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { createBanner, getBanner, updateBanner } from "../../../api/bannerApi";
import { getErrorMessage } from "../../../api/axiosClient";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const inputCls = "w-full rounded-lg border p-2.5";

export default function BannerForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const { register, handleSubmit, reset, getValues, formState: { errors } } = useForm({
    defaultValues: { position: "HOME_TOP", sortOrder: 0 },
  });

  const { data: banner } = useQuery({
    queryKey: ["banner", id],
    queryFn: () => getBanner(id),
    enabled: isEdit,
  });

  useEffect(() => {
    if (banner) {
      reset({ ...banner, linkUrl: banner.linkUrl ?? "" });
      setPreview(banner.imageUrl);
    }
  }, [banner, reset]);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!TYPES.includes(f.type)) return toast.error("Only JPG, PNG, WebP allowed");
    if (f.size > 5 * 1024 * 1024) return toast.error("Image must be 5 MB or smaller");
    setFile(f);
  };

  const save = useMutation({
    mutationFn: (values) =>
      isEdit ? updateBanner(id, { ...values, file }) : createBanner({ ...values, file }),
    onSuccess: () => {
      toast.success(isEdit ? "Banner updated" : "Banner created");
      qc.invalidateQueries({ queryKey: ["banners"] });
      qc.invalidateQueries({ queryKey: ["banner", id] });
      navigate("/admin/banners");
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const onSubmit = (values) => {
    if (!isEdit && !file) return toast.error("Banner image is required");
    if (values.endDate < values.startDate) return toast.error("End date cannot be before start date");
    save.mutate(values);
  };

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">{isEdit ? "Edit Banner" : "Add Banner"}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl bg-white p-6 shadow">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Title</span>
          <input className={inputCls} {...register("title", { required: "Title is required", minLength: { value: 2, message: "Minimum 2 characters" } })} />
          {errors.title && <span className="text-xs text-red-600">{errors.title.message}</span>}
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Link (optional, jaise /sale/diwali)</span>
          <input className={inputCls} {...register("linkUrl")} />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Position</span>
            <select className={inputCls} {...register("position")}>
              <option value="HOME_TOP">Home top</option>
              <option value="HOME_MIDDLE">Home middle</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Sort order</span>
            <input type="number" className={inputCls} {...register("sortOrder", { valueAsNumber: true })} />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Start date</span>
            <input type="date" className={inputCls} {...register("startDate", { required: "Required" })} />
            {errors.startDate && <span className="text-xs text-red-600">{errors.startDate.message}</span>}
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">End date</span>
            <input type="date" className={inputCls} {...register("endDate", { required: "Required" })} />
            {errors.endDate && <span className="text-xs text-red-600">{errors.endDate.message}</span>}
          </label>
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium">
            Banner image {isEdit && "(naya choose karo to replace hoga)"}
          </span>
          <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={pick} />
          {preview && (
            <img src={preview} alt="Preview" className="mt-3 max-h-48 w-full rounded-lg object-cover" />
          )}
        </div>

        <div className="flex gap-3">
          <button
            disabled={save.isPending}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white disabled:opacity-60"
          >
            {save.isPending ? "Saving..." : isEdit ? "Update Banner" : "Create Banner"}
          </button>
          <button type="button" onClick={() => navigate("/admin/banners")} className="rounded-lg border px-5 py-2.5">
            Back
          </button>
        </div>
      </form>
    </div>
  );
}