import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

export default function ThemeChart({ data }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200 h-72">
      <h3 className="mb-3 text-sm font-semibold">Top Themes</h3>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={data} layout="vertical">
          <XAxis type="number" />
          <YAxis dataKey="theme" type="category" width={120} />
          <Tooltip />
          <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 4, 4]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
