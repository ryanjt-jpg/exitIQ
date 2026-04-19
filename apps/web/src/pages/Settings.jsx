export default function Settings({ org }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">Settings</h2>
      <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
        <p className="text-sm text-slate-600">Organization</p>
        <p className="mt-1">{org?.name || "Unknown"}</p>
      </div>
      <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
        <p className="text-sm text-slate-600">Digest Recipients</p>
        <p className="mt-1 text-sm">{(org?.digest_emails || []).join(", ") || "No recipients configured"}</p>
      </div>
    </section>
  );
}
