import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { getStoreError } from "../../api/storeClient";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();

  const onSubmit = async (v) => {
    try {
      await login(v);
      toast.success("Welcome back");
      navigate("/");
    } catch (e) {
      toast.error(getStoreError(e));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-sm space-y-4 rounded-xl border p-6">
      <h1 className="text-2xl font-bold">Login</h1>
      <input type="email" required placeholder="Email" className="w-full rounded-lg border p-2.5" {...register("email")} />
      <input type="password" required placeholder="Password" className="w-full rounded-lg border p-2.5" {...register("password")} />
      <button disabled={isSubmitting} className="w-full rounded-lg bg-indigo-600 p-2.5 text-white disabled:opacity-60">
        {isSubmitting ? "Signing in..." : "Login"}
      </button>
      <p className="text-sm">Naye ho? <Link to="/register" className="text-indigo-600">Register</Link></p>
    </form>
  );
}