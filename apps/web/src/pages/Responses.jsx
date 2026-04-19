import InterviewTable from "../components/InterviewTable";

export default function Responses({ interviews }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">Responses</h2>
      <InterviewTable items={interviews} />
    </section>
  );
}
