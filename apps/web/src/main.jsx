import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Dashboard from "./pages/Dashboard";
import Responses from "./pages/Responses";
import Installs from "./pages/Installs";
import Settings from "./pages/Settings";
import { getSupabase } from "./lib/supabase";

const tabs = ["dashboard", "responses", "installs", "settings"];

function App() {
  const [tab, setTab] = useState("dashboard");
  const [interviews, setInterviews] = useState([]);
  const [latestDigest, setLatestDigest] = useState(null);
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function bootstrap() {
      try {
        const supabase = await getSupabase();

        const {
          data: { session }
        } = await supabase.auth.getSession();

        if (!session?.user) {
          setError("Sign in via Supabase Auth first.");
          return;
        }

        const { data: orgRow } = await supabase.from("organizations").select("*").eq("user_id", session.user.id).single();
        if (!orgRow) {
          setError("No organization record found for this user.");
          return;
        }
        setOrg(orgRow);

        const { data: interviewRows } = await supabase
          .from("interviews")
          .select("id,created_at,summary,themes,sentiment,messages")
          .eq("org_id", orgRow.id)
          .order("created_at", { ascending: false })
          .limit(100);

        const { data: digestRows } = await supabase
          .from("digests")
          .select("id, content, created_at")
          .eq("org_id", orgRow.id)
          .order("created_at", { ascending: false })
          .limit(1);

        setInterviews(interviewRows || []);
        setLatestDigest(digestRows?.[0] || null);
      } catch (err) {
        setError(err.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }

    bootstrap();
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-50 to-white">
      <div className="mx-auto max-w-6xl p-6">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold">ExitIQ</h1>
          <p className="text-sm text-slate-600">AI cancellation intelligence dashboard</p>
        </header>

        <nav className="mb-6 flex flex-wrap gap-2">
          {tabs.map((item) => (
            <button
              key={item}
              className={`px-3 py-1.5 rounded-lg text-sm border ${tab === item ? "bg-brand text-white border-brand" : "bg-white border-slate-200"}`}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {!loading && !error && tab === "dashboard" && <Dashboard interviews={interviews} latestDigest={latestDigest} />}
        {!loading && !error && tab === "responses" && <Responses interviews={interviews} />}
        {!loading && !error && tab === "installs" && <Installs apiKey={org?.api_key} />}
        {!loading && !error && tab === "settings" && <Settings org={org} />}
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
