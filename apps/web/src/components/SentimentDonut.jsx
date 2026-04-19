import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = ["#10b981", "#f59e0b", "#ef4444"];

export default function SentimentDonut({ data }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200 h-72">
      <h3 className="mb-3 text-sm font-semibold">Sentiment</h3>
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie data={data} innerRadius={50} outerRadius={85} dataKey="value" nameKey="name">
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
