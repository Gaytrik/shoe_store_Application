import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { listCategories } from "../../../api/categoryApi";
import { createProduct, getProduct, updateProduct } from "../../../api/productApi";
import { getErrorMessage } from "../../../api/axiosClient";
import ImageManager from "../../../components/products/ImageManager";
import VariantManager from "../../../components/products/VariantManager";

const schema = z
  .object({
    name: z.string().min(3, "Minimum 3 characters").max(150, "Maximum 150 characters"),
    brand: z.string().min(1, "Brand is required"),
    categoryId: z.string().min(1, "Select a category"),
    description: z.string().min(1, "Description is required"),
    price: z.number({ error: "Price is required" }).positive("Must be greater than 0"),
    discountPrice: z.number().min(0, "Cannot be negative").optional(),
    gender: z.enum(["MEN", "WOMEN", "UNISEX", "KIDS"]),
  })
  .refine((d) => d.discountPrice == null || d.discountPrice <= d.price, {
    message: "Discount price cannot exceed price",
    path: ["discountPrice"],
  });

const inputCls = "w-full rounded-lg border p-2.5";

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error.message}</span>}
    </label>
  );
}

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { gender: "UNISEX" } });

  const { data: categories } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: () => listCategories({ status: "ACTIVE", size: 50 }),
  });

  const { data: product } = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id),
    enabled: isEdit,
  });

  useEffect(() => {
    if (product) reset({ ...product, discountPrice: product.discountPrice ?? undefined });
  }, [product, reset]);

  const save = useMutation({
    mutationFn: (values) => (isEdit ? updateProduct(id, values) : createProduct(values)),
    onSuccess: (saved) => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["product", saved.id] });
      if (isEdit) {
        toast.success("Product updated");
      } else {
        toast.success("Product created. Ab images upload karo");
        navigate(`/admin/products/${saved.id}/edit`);
      }
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">{isEdit ? "Edit Product" : "Add Product"}</h1>

      <form
        onSubmit={handleSubmit((v) => save.mutate(v))}
        className="space-y-4 rounded-xl bg-white p-6 shadow"
      >
        <Field label="Product name" error={errors.name}>
          <input className={inputCls} {...register("name")} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Brand" error={errors.brand}>
            <input className={inputCls} {...register("brand")} />
          </Field>
          <Field label="Category" error={errors.categoryId}>
            <select className={inputCls} {...register("categoryId")}>
              <option value="">Select category</option>
              {categories?.content.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Field label="Price (₹)" error={errors.price}>
            <input type="number" step="0.01" className={inputCls} {...register("price", { valueAsNumber: true })} />
          </Field>
          <Field label="Discount price (₹)" error={errors.discountPrice}>
            <input
              type="number"
              step="0.01"
              className={inputCls}
              {...register("discountPrice", {
                setValueAs: (v) => (v === "" || v == null ? undefined : Number(v)),
              })}
            />
          </Field>
          <Field label="Gender" error={errors.gender}>
            <select className={inputCls} {...register("gender")}>
              <option value="MEN">Men</option>
              <option value="WOMEN">Women</option>
              <option value="UNISEX">Unisex</option>
              <option value="KIDS">Kids</option>
            </select>
          </Field>
        </div>

        <Field label="Description" error={errors.description}>
          <textarea rows={4} className={inputCls} {...register("description")} />
        </Field>

        <div className="flex gap-3">
          <button
            disabled={isSubmitting || save.isPending}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white disabled:opacity-60"
          >
            {save.isPending ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="rounded-lg border px-5 py-2.5"
          >
            Back
          </button>
        </div>
      </form>

     {isEdit && product ? (
  <>
    <ImageManager product={product} />
    <VariantManager product={product} />
  </>
) : (
  <p className="text-sm text-gray-500">Images aur variants ke liye pehle product create karo.</p>
)}
    </div>
  );
}