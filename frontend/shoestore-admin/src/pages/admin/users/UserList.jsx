import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listUsers } from "../../../api/userApi";

export default function UserList() {
  const [page, setPage] = useState(0);
  const { data, isLoading } = useQuery({
    queryKey: ["users", page],
    queryFn: () => listUsers({ page, size: 10 }),
    placeholderData: (prev) => prev,
  });

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Users</h1>
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td className="p-4" colSpan={5}>Loading...</td></tr>}
            {data?.content.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.role}</td>
                <td className="p-3">{u.status}</td>
                <td className="p-3">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="rounded border bg-white px-3 py-1 disabled:opacity-50">Prev</button>
          <span className="text-sm">Page {page + 1} of {data.totalPages}</span>
          <button disabled={data.last} onClick={() => setPage((p) => p + 1)} className="rounded border bg-white px-3 py-1 disabled:opacity-50">Next</button>
        </div>
      )}
    </div>
  );
}