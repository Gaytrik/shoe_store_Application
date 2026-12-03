import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { createAddress, deleteAddress, listAddresses, updateAddress } from "../../api/storeApi";
import { getStoreError } from "../../api/storeClient";

const cls = "w-full rounded-lg border p-2.5";

export default function Addresses() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const { data } = useQuery({ queryKey: ["addresses"], queryFn: listAddresses });
  const { register, handleSubmit, reset } = useForm();

  const refresh = () => qc.invalidateQueries({ queryKey: ["addresses"] });
  const onError = (e) => toast.error(getStoreError(e));

  const save = useMutation({
    mutationFn: (v) => (editing ? updateAddress(editing, v) : createAddress(v)),
    onSuccess: () => {
      toast.success(editing ? "Address updated" : "Address added");
      setEditing(null);
      reset({});
      refresh();
    },
    onError,
  });
  const remove = useMutation({ mutationFn: deleteAddress, onSuccess: refresh, onError });

  const edit = (a) => {
    setEditing(a.id);
    reset({ ...a, line2: a.line2 ?? "" });
  };

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">My addresses</h1>
        {data?.length === 0 && <p className="text-gray-500">Abhi koi address nahi hai.</p>}
        {data?.map((a) => (
          <div key={a.id} className="rounded-xl border p-4 text-sm">
            <p className="font-medium">
              {a.fullName} · {a.phone}
              {a.defaultAddress && <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-xs text-green-700">Default</span>}
            </p>
            <p className="text-gray-600">{a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} - {a.pincode}</p>
            <div className="mt-2 space-x-3">
              <button className="text-indigo-600" onClick={() => edit(a)}>Edit</button>
              <button className="text-red-600" onClick={() => confirm("Delete address?") && remove.mutate(a.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit((v) => save.mutate({ ...v, defaultAddress: !!v.defaultAddress }))}
        className="h-fit space-y-3 rounded-xl border p-4">
        <h2 className="font-semibold">{editing ? "Edit address" : "Add new address"}</h2>
        <input required placeholder="Full name" className={cls} {...register("fullName")} />
        <input required placeholder="Mobile (10 digit)" className={cls} {...register("phone")} />
        <input required placeholder="Address line 1" className={cls} {...register("line1")} />
        <input placeholder="Address line 2 (optional)" className={cls} {...register("line2")} />
        <div className="grid grid-cols-2 gap-3">
          <input required placeholder="City" className={cls} {...register("city")} />
          <input required placeholder="State" className={cls} {...register("state")} />
        </div>
        <input required placeholder="Pincode (6 digit)" className={cls} {...register("pincode")} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("defaultAddress")} /> Default address banao
        </label>
        <div className="flex gap-3">
          <button disabled={save.isPending} className="rounded-lg bg-indigo-600 px-5 py-2 text-white disabled:opacity-60">
            {editing ? "Update" : "Add address"}
          </button>
          {editing && (
            <button type="button" className="rounded-lg border px-5 py-2"
              onClick={() => { setEditing(null); reset({}); }}>Cancel</button>
          )}
        </div>
      </form>
    </div>
  );
}