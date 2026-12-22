export default function DashboardHeader({ user }) {
  return (
    <header className="flex items-center justify-between bg-white px-6 py-4 border-b">
      <h2 className="text-lg font-semibold text-slate-800">
        Student Portal
      </h2>

      <div className="text-right">
        <p className="font-medium text-slate-900">
          {user.name}
        </p>
        <p className="text-sm text-slate-500">
          {user.role}
        </p>
      </div>
    </header>
  );
}