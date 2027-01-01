import { useState } from "react";
import { Link } from "react-router-dom";
import { bulkStart, bulkStatus, Row } from "../services/api";

const PRESETS: Record<string, string> = {
  Animals: "Elephant, Lion, Rabbit, Giraffe, Panda",
  Fruits: "Apple, Banana, Mango, Orange, Grapes",
  Vehicles: "Car, Bus, Aeroplane, Train, Boat",
};

export default function Bulk() {
  const [text, setText] = useState(PRESETS.Animals);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(names: string[], keep: Row[]) {
    setBusy(true);
    setError("");
    try {
      const { job_id } = await bulkStart(names);
      let latest: Row[] = [];
      do {
        latest = await bulkStatus(job_id);
        setRows([...keep, ...latest]);
        await new Promise((r) => setTimeout(r, 2000));
      } while (latest.some((r) => r.status === "waiting" || r.status === "working"));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const failed = rows.filter((r) => r.status === "failed");

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <Link to="/dashboard" className="text-violet-700">Back to dashboard</Link>
      <h1 className="text-3xl font-black">Bulk generator</h1>
      {Object.keys(PRESETS).map((p) => <button key={p} className="mr-2 rounded-full border px-4 py-1" onClick={() => setText(PRESETS[p])}>{p}</button>)}
      <textarea aria-label="Objects, separated by commas" value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-xl border p-3" />
      <button disabled={busy} className="rounded-xl bg-violet-600 px-6 py-3 font-bold text-white disabled:opacity-50"
        onClick={() => run(text.split(",").map((s) => s.trim()).filter(Boolean), [])}>Generate all</button>
      {!busy && failed.length > 0 && (
        <button className="ml-3 underline" onClick={() => run(failed.map((r) => r.name), rows.filter((r) => r.status !== "failed"))}>Retry failed</button>
      )}
      <p role="alert" className="text-rose-700">{error}</p>
      <ul>{rows.map((r, i) => <li key={i} className="border-b py-2">{r.name}: <b>{r.status}</b> {r.error}</li>)}</ul>
      <Link to="/gallery" className="text-violet-700">Finished pages appear in the gallery</Link>
    </main>
  );
}
