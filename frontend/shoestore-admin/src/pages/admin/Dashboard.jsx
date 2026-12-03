import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getStats } from "../../api/dashboardApi";

function Card({ label, value, to, warn }) {
  const body = (
    <div className={`rounded-xl bg-white p-5 shadow ${warn && value > 0 ? "ring-2 ring-red-300" : ""}`}>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export default function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["stats"], queryFn: getStats });

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>
      {isLoading && <p>Loading...</p>}
      {data && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          <Card label="Total products" value={data.totalProducts} to="/admin/products" />
          <Card label="Active products" value={data.activeProducts} />
          <Card label="Inactive (draft)" value={data.inactiveProducts} />
          <Card label="Categories" value={data.totalCategories} to="/admin/categories" />
          <Card label="Low stock products" value={data.lowStockProducts} to="/admin/low-stock" warn />
          <Card label="Users" value={data.totalUsers} to="/admin/users" />
        </div>
      )}
    </div>
  );
}