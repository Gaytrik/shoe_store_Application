import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { updateProfile } from "../../api/storeApi";
import { getStoreError } from "../../api/storeClient";

const view = "bg-gray-50 border-gray-200 text-black cursor-not-allowed";
const edit = "focus:border-black bg-white";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });

  useEffect(() => {
    if (user) setForm({ name: user.name ?? "", phone: user.phone ?? "" });
  }, [user]);

  const change = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value });
  };

  const cancel = () => {
    setForm({ name: user.name ?? "", phone: user.phone ?? "" });
    setIsEditing(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) {
      return toast.error("Valid 10 digit mobile number daalo");
    }
    setSaving(true);
    try {
      const updated = await updateProfile({ name: form.name.trim(), phone: form.phone });
      setUser(updated);
      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      toast.error(getStoreError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully!");
    navigate("/");
  };

  if (!user) return null;

  return (
    <div className="flex min-h-[600px] flex-col items-center justify-center gap-10 p-4 md:flex-row md:items-start md:justify-start md:p-12">
      {/* Sidebar */}
      <aside className="mb-8 flex min-h-[380px] w-full flex-col items-center rounded-3xl border border-[#ecedf3] bg-white p-7 shadow-lg md:mb-0 md:w-80">
        <div className="mb-4 flex h-32 w-32 items-center justify-center rounded-2xl border-4 border-[#f5f5fa] bg-[#f0f3f8] shadow">
          <span className="text-6xl font-bold uppercase text-gray-400">{user.name?.[0] ?? "U"}</span>
        </div>
        <div className="mb-1 max-w-full truncate text-base font-medium text-gray-800">{user.name}</div>
        <div className="mb-5 break-all text-center text-xs lowercase text-gray-600">{user.email}</div>

        <Link to="/orders" className="w-full">
          <button className="mb-2 mt-2 w-full rounded-xl border border-gray-200 bg-white py-2 text-base font-medium text-gray-800 shadow-sm transition hover:border-gray-400 hover:bg-gray-50">
            Order History
          </button>
        </Link>
        <Link to="/addresses" className="w-full">
          <button className="mb-2 w-full rounded-xl border border-gray-200 bg-white py-2 text-base font-medium text-gray-800 shadow-sm transition hover:border-gray-400 hover:bg-gray-50">
            My Addresses
          </button>
        </Link>
        <Link to="/wishlist" className="w-full">
          <button className="mb-2 w-full rounded-xl border border-gray-200 bg-white py-2 text-base font-medium text-gray-800 shadow-sm transition hover:border-gray-400 hover:bg-gray-50">
            Wishlist
          </button>
        </Link>
        <button onClick={handleLogout}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-2 text-base font-semibold text-white shadow-sm transition hover:bg-red-600">
          <LogOut size={18} /> Logout
        </button>
      </aside>

      {/* Main */}
      <main className="w-full flex-1 px-2 md:px-0">
        <h2 className="mb-8 text-2xl font-bold text-gray-800 md:text-3xl">Account Information</h2>
        <form className="flex max-w-2xl flex-col gap-6" onSubmit={submit}
          onKeyDown={(e) => { if (!isEditing && e.key === "Enter") e.preventDefault(); }}>
          <div>
            <label htmlFor="name" className="mb-1 block font-semibold text-gray-700">
              Full Name <span className="text-red-400">*</span>
            </label>
            <input id="name" name="name" required minLength={2} maxLength={60}
              value={form.name} onChange={change} disabled={!isEditing}
              className={`mt-1 w-full rounded-lg border px-4 py-2.5 text-base outline-none transition ${isEditing ? edit : view}`} />
          </div>

          <div>
            <label htmlFor="email" className="mb-1 block font-semibold text-gray-700">
              Email Address <span className="text-red-400">*</span>
            </label>
            <input id="email" type="email" value={user.email} disabled readOnly
              className={`mt-1 w-full rounded-lg border px-4 py-2.5 text-base ${view}`} />
          </div>

          <div>
            <label htmlFor="phone" className="mb-1 block font-semibold text-gray-700">
              Phone Number <span className="font-normal text-gray-400">(Optional)</span>
            </label>
            <input id="phone" name="phone" inputMode="numeric" maxLength={10}
              placeholder={isEditing ? "10 digit mobile number" : "-"}
              value={form.phone} onChange={change} disabled={!isEditing}
              className={`mt-1 w-full rounded-lg border px-4 py-2.5 text-base outline-none transition ${isEditing ? edit : view}`} />
          </div>

          <div className="flex gap-4">
            {!isEditing ? (
              <button type="button" onClick={() => setIsEditing(true)}
                className="mt-2 w-36 rounded-xl bg-black py-2.5 font-bold text-white shadow transition hover:bg-gray-800">
                Update
              </button>
            ) : (
              <>
                <button type="submit" disabled={saving}
                  className={`mt-2 w-36 rounded-xl bg-black py-2.5 font-bold text-white shadow transition ${saving ? "cursor-not-allowed opacity-70" : "hover:bg-gray-800"}`}>
                  {saving ? "Saving..." : "Save"}
                </button>
                <button type="button" onClick={cancel}
                  className="mt-2 w-36 rounded-xl border border-gray-200 bg-white py-2.5 font-semibold text-black shadow transition hover:bg-gray-50">
                  Cancel
                </button>
              </>
            )}
          </div>

          <p className="text-xs text-gray-500">
            Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "-"}
          </p>
        </form>
      </main>
    </div>
  );
}