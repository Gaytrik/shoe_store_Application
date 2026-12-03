const COLORS = {
  PLACED: "bg-blue-100 text-blue-700",
  PACKED: "bg-yellow-100 text-yellow-700",
  SHIPPED: "bg-purple-100 text-purple-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${COLORS[status] ?? "bg-gray-200 text-gray-600"}`}>
      {status}
    </span>
  );
}