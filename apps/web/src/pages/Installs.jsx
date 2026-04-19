export default function Installs({ apiKey = "org_example_key" }) {
  const widgetHost = import.meta.env.VITE_WIDGET_PUBLIC_URL || window.location.origin;
  const snippet = `<script src="${widgetHost}/widget/booked.js" data-api-key="${apiKey}"></script>\n<div id="churn-autopsy-widget"></div>`;

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">Installs</h2>
      <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
        <p className="text-sm text-slate-600">API Key</p>
        <p className="font-mono text-sm mt-1">{apiKey}</p>
      </div>
      <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
        <p className="text-sm text-slate-600 mb-2">Embed Snippet</p>
        <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">{snippet}</pre>
      </div>
    </section>
  );
}
