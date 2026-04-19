export default function InterviewTable({ items = [] }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200 overflow-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b border-slate-200">
            <th className="py-2">Date</th>
            <th className="py-2">Sentiment</th>
            <th className="py-2">Themes</th>
            <th className="py-2">Summary</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-slate-100 align-top">
              <td className="py-2 pr-2">{new Date(item.created_at).toLocaleDateString()}</td>
              <td className="py-2 pr-2 capitalize">{item.sentiment || "-"}</td>
              <td className="py-2 pr-2">{(item.themes || []).join(", ") || "-"}</td>
              <td className="py-2">{item.summary || "Pending summary"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
