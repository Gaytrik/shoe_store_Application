import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Star, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  uploadImage,
  deleteImage,
  setPrimaryImage,
  reorderImages,
} from "../../api/productApi";
import { getErrorMessage } from "../../api/axiosClient";

const ANGLES = ["FRONT", "BACK", "SIDE", "TOP", "SOLE"];
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ImageManager({ product }) {
  const qc = useQueryClient();
  const [file, setFile] = useState(null);
  const [angle, setAngle] = useState("FRONT");
  const images = product.images ?? [];

  const done = (msg) => () => {
    if (msg) toast.success(msg);
    qc.invalidateQueries({ queryKey: ["product", product.id] });
    qc.invalidateQueries({ queryKey: ["products"] });
  };
  const onError = (e) => toast.error(getErrorMessage(e));

  const upload = useMutation({
    mutationFn: () => uploadImage(product.id, { file, angle }),
    onSuccess: () => {
      setFile(null);
      done("Image uploaded")();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (imageId) => deleteImage(product.id, imageId),
    onSuccess: done("Image deleted"),
    onError,
  });
  const primary = useMutation({
    mutationFn: (imageId) => setPrimaryImage(product.id, imageId),
    onSuccess: done("Primary image updated"),
    onError,
  });
  const reorder = useMutation({
    mutationFn: (ids) => reorderImages(product.id, ids),
    onSuccess: done(),
    onError,
  });

  const pick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!TYPES.includes(f.type)) return toast.error("Only JPG, PNG, WebP allowed");
    if (f.size > 5 * 1024 * 1024) return toast.error("Image must be 5 MB or smaller");
    setFile(f);
  };

  const move = (index, dir) => {
    const ids = images.map((i) => i.id);
    const target = index + dir;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorder.mutate(ids);
  };

  return (
    <div className="space-y-4 rounded-xl bg-white p-6 shadow">
      <h2 className="text-lg font-semibold">Images ({images.length}/5)</h2>

      {images.length < 5 && (
        <div className="flex flex-wrap items-center gap-3">
          <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={pick} />
          <select
            value={angle}
            onChange={(e) => setAngle(e.target.value)}
            className="rounded-lg border p-2"
          >
            {ANGLES.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
          <button
            disabled={!file || upload.isPending}
            onClick={() => upload.mutate()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
          >
            {upload.isPending ? "Uploading..." : "Upload"}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
        {images.map((img, i) => (
          <div
            key={img.id}
            className={`rounded-lg border p-2 ${img.primary ? "border-indigo-500 ring-2 ring-indigo-200" : ""}`}
          >
            <img
              src={img.url}
              alt={img.altText}
              loading="lazy"
              className="aspect-square w-full rounded object-cover"
            />
            <p className="mt-1 text-center text-xs text-gray-500">{img.angle}</p>
            <div className="mt-1 flex items-center justify-between">
              <button onClick={() => move(i, -1)} disabled={i === 0} className="disabled:opacity-30">
                <ArrowLeft size={16} />
              </button>
              <button
                onClick={() => primary.mutate(img.id)}
                title="Make primary"
                className={img.primary ? "text-yellow-500" : "text-gray-400"}
              >
                <Star size={16} fill={img.primary ? "currentColor" : "none"} />
              </button>
              <button
                onClick={() => confirm("Delete this image?") && remove.mutate(img.id)}
                className="text-red-600"
              >
                <Trash2 size={16} />
              </button>
              <button
                onClick={() => move(i, 1)}
                disabled={i === images.length - 1}
                className="disabled:opacity-30"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}