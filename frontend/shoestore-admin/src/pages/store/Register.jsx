import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { getStoreError } from "../../api/storeClient";

export default function Register() {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();

  const onSubmit = async (v) => {
    try {
      await signup(v);
      toast.success("Account created");
      navigate("/");
    } catch (e) {
      toast.error(getStoreError(e));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-sm space-y-4 rounded-xl border p-6">
      <h1 className="text-2xl font-bold">Create account</h1>
      <input required minLength={2} placeholder="Name" className="w-full rounded-lg border p-2.5" {...register("name")} />
      <input type="email" required placeholder="Email" className="w-full rounded-lg border p-2.5" {...register("email")} />
      <input type="password" required minLength={8} placeholder="Password" className="w-full rounded-lg border p-2.5" {...register("password")} />
      <p className="text-xs text-gray-500">Kam se kam 8 characters, ek capital, ek small letter aur ek number.</p>
      <button disabled={isSubmitting} className="w-full rounded-lg bg-indigo-600 p-2.5 text-white disabled:opacity-60">
        {isSubmitting ? "Creating..." : "Register"}
      </button>
      <p className="text-sm">Account hai? <Link to="/login" className="text-indigo-600">Login</Link></p>
    </form>
  );
}