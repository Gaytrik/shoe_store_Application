import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { adminLogin } from "../../api/authApi";
import { getErrorMessage } from "../../api/axiosClient";
import { saveToken } from "../../utils/auth";

export default function AdminLogin() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      const res = await adminLogin(values);
      saveToken(res.accessToken);
      toast.success("Login successful");
      navigate("/admin/dashboard");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm space-y-4 rounded-xl bg-white p-8 shadow"
      >
        <h1 className="text-2xl font-bold">Admin Login</h1>
        <input
          type="email"
          placeholder="Email"
          required
          className="w-full rounded-lg border p-2.5"
          {...register("email")}
        />
        <input
          type="password"
          placeholder="Password"
          required
          className="w-full rounded-lg border p-2.5"
          {...register("password")}
        />
        <button
          disabled={isSubmitting}
          className="w-full rounded-lg bg-indigo-600 p-2.5 font-medium text-white disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Login"}
        </button>
      </form>
    </div>
  );
}