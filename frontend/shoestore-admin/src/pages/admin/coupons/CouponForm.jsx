import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { createCoupon, getCoupon, updateCoupon } from "../../../api/couponApi";
import { getErrorMessage } from "../../../api/axiosClient";

const inputCls = "w-full rounded-lg border p-2.5";
const num = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {error && <span className="text-xs text-red-600">{error.message}</span>}
    </label>
  );
}

export default function CouponForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: { type: "PERCENT", visibility: "PUBLIC", perUserLimit: 1, minOrderAmount: 0, firstOrderOnly: false },
  });
  const type = watch("type");

  const { data: coupon } = useQuery({
    queryKey: ["coupon", id],
    queryFn: () => getCoupon(id),
    enabled: isEdit,
  });

  useEffect(() => {
    if (coupon) {
      reset({
        ...coupon,
        description: coupon.description ?? "",
        maxDiscount: coupon.maxDiscount ?? "",
        totalUsageLimit: coupon.totalUsageLimit ?? "",
      });
    }
  }, [coupon, reset]);

  const save = useMutation({
    mutationFn: (body) => (isEdit ? updateCoupon(id, body) : createCoupon(body)),
    onSuccess: () => {
      toast.success(isEdit ? "Coupon updated" : "Coupon created");
      qc.invalidateQueries({ queryKey: ["coupons"] });
      navigate("/admin/coupons");
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const onSubmit = (v) => {
    if (v.endDate < v.startDate) return toast.error("End date cannot be before start date");
    save.mutate({
      code: v.code,
      title: v.title,
      description: v.description || null,
      type: v.type,
      value: num(v.value),
      maxDiscount: v.type === "PERCENT" ? num(v.maxDiscount) : null,
      minOrderAmount: num(v.minOrderAmount) ?? 0,
      startDate: v.startDate,
      endDate: v.endDate,
      totalUsageLimit: num(v.totalUsageLimit),
      perUserLimit: num(v.perUserLimit) ?? 1,
      firstOrderOnly: !!v.firstOrderOnly,
      visibility: v.visibility,
    });
  };

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">{isEdit ? "Edit Coupon" : "Add Coupon"}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl bg-white p-6 shadow">
        <div className="grid grid-cols-2 gap-4">
          <Field label={isEdit ? "Code (badal nahi sakte)" : "Code"} error={errors.code}>
            <input
              disabled={isEdit}
              className={`${inputCls} uppercase disabled:bg-gray-100`}
              {...register("code", {
                required: "Code is required",
                minLength: { value: 3, message: "Minimum 3 characters" },
                pattern: { value: /^[A-Za-z0-9_-]+$/, message: "Letters, numbers, - and _ only" },
              })}
            />
          </Field>
          <Field label="Title" error={errors.title}>
            <input className={inputCls} {...register("title", { required: "Title is required" })} />
          </Field>
        </div>

        <Field label="Description (optional)">
          <textarea rows={2} className={inputCls} {...register("description")} />
        </Field>

        <div className="grid grid-cols-3 gap-4">
          <Field label="Type">
            <select className={inputCls} {...register("type")}>
              <option value="PERCENT">Percent (%)</option>
              <option value="FLAT">Flat (₹)</option>
            </select>
          </Field>
          <Field label={type === "PERCENT" ? "Value (%)" : "Value (₹)"} error={errors.value}>
            <input type="number" step="0.01" className={inputCls}
              {...register("value", { required: "Required", min: { value: 0.01, message: "Must be > 0" } })} />
          </Field>
          {type === "PERCENT" && (
            <Field label="Max discount (₹)">
              <input type="number" step="0.01" className={inputCls} {...register("maxDiscount")} />
            </Field>
          )}
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Field label="Min order (₹)">
            <input type="number" step="0.01" min="0" className={inputCls} {...register("minOrderAmount")} />
          </Field>
          <Field label="Total usage limit (khali = unlimited)">
            <input type="number" min="1" className={inputCls} {...register("totalUsageLimit")} />
          </Field>
          <Field label="Per user limit">
            <input type="number" min="1" className={inputCls} {...register("perUserLimit")} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Start date" error={errors.startDate}>
            <input type="date" className={inputCls} {...register("startDate", { required: "Required" })} />
          </Field>
          <Field label="End date" error={errors.endDate}>
            <input type="date" className={inputCls} {...register("endDate", { required: "Required" })} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Visibility">
            <select className={inputCls} {...register("visibility")}>
              <option value="PUBLIC">Public (offers list me dikhe)</option>
              <option value="HIDDEN">Hidden (sirf code se)</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 pt-6 text-sm">
            <input type="checkbox" {...register("firstOrderOnly")} /> Sirf pehle order par
          </label>
        </div>

        <div className="flex gap-3">
          <button disabled={save.isPending} className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white disabled:opacity-60">
            {save.isPending ? "Saving..." : isEdit ? "Update Coupon" : "Create Coupon"}
          </button>
          <button type="button" onClick={() => navigate("/admin/coupons")} className="rounded-lg border px-5 py-2.5">
            Back
          </button>
        </div>
      </form>
    </div>
  );
}