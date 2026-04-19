import SentimentDonut from "../components/SentimentDonut";
import ThemeChart from "../components/ThemeChart";

export default function Dashboard({ interviews = [], latestDigest }) {
  const sentimentCounts = interviews.reduce(
    (acc, row) => {
      if (row.sentiment === "positive") acc.positive += 1;
      if (row.sentiment === "neutral") acc.neutral += 1;
      if (row.sentiment === "negative") acc.negative += 1;
      return acc;
    },
    { positive: 0, neutral: 0, negative: 0 }
  );

  const sentimentData = [
    { name: "positive", value: sentimentCounts.positive },
    { name: "neutral", value: sentimentCounts.neutral },
    { name: "negative", value: sentimentCounts.negative }
  ];

  const themeMap = new Map();
  interviews.forEach((row) => {
    (row.themes || []).forEach((theme) => {
      themeMap.set(theme, (themeMap.get(theme) || 0) + 1);
    });
  });

  const themeData = Array.from(themeMap.entries())
    .map(([theme, count]) => ({ theme, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
          <p className="text-xs uppercase tracking-wide text-slate-500">Interviews This Week</p>
          <p className="text-2xl font-semibold mt-1">{interviews.length}</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200 md:col-span-2">
          <p className="text-xs uppercase tracking-wide text-slate-500">Latest Digest</p>
          <p className="text-sm mt-2 whitespace-pre-wrap">{latestDigest?.content?.slice(0, 240) || "No digest generated yet."}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SentimentDonut data={sentimentData} />
        <ThemeChart data={themeData} />
      </div>
    </section>
  );
}
