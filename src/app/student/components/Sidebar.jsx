
import Link from "next/link";

const navigation = [
  {
    name: "Dashboard",
    href: "/student/dashboard",
    icon: "🏠",
  },
  {
    name: "Campus Complaints",
    href: "/student/complaints",
    icon: "📋",
  },
  {
    name: "My Complaints",
    href: "/student/my-complaints",
    icon: "📝",
  },
  {
    name: "Submit Complaint",
    href: "/student/submit-complaint",
    icon: "➕",
  },
  {
    name: "Profile",
    href: "/student/profile",
    icon: "👤",
  },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-5">
      <h1 className="text-2xl font-bold mb-10">
        NyaySetu
      </h1>

      <nav className="space-y-2">
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-slate-700 transition"
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
