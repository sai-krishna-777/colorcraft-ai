import { FormEvent, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { generate, imageUrl, Options, saveImage } from "../services/api";

const CHOICES = {
  style: ["cute cartoon", "realistic outline", "kawaii", "simple preschool", "educational illustration", "detailed coloring book", "storybook illustration"],
  age_group: ["2-4", "4-6", "6-8", "8-12"],
  complexity: ["easy", "medium", "advanced"],
  orientation: ["portrait", "landscape"],
};
const box = "w-full rounded-xl border px-3 py-2";

export default function Generator() {
  const [params] = useSearchParams();
  const [options, setOptions] = useState<Options>({
    object_name: params.get("object") ?? "", description: "", style: "cute cartoon",
    age_group: "4-6", complexity: "easy", orientation: "portrait",
  });
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (key: keyof Options, value: string) => setOptions({ ...options, [key]: value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      setId((await generate(options)).id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    try {
      const blob = await (await fetch(imageUrl(id))).blob();
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement("a"), { href: url, download: blob.type === "image/jpeg" ? "coloring-page.jpg" : "coloring-page.png" }).click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Download failed. Check the backend is running.");
    }
  }

  return (
    <main className="mx-auto grid max-w-5xl gap-8 p-6 md:grid-cols-2">
      <form onSubmit={submit} className="space-y-3">
        <Link to="/dashboard" className="text-violet-700">Back to dashboard</Link>
        <h1 className="text-3xl font-black">Make a coloring page</h1>
        <label className="block">Object
          <input required maxLength={60} className={box} value={options.object_name} onChange={(e) => set("object_name", e.target.value)} />
        </label>
        <label className="block">Description (optional)
          <textarea maxLength={300} className={box} value={options.description} onChange={(e) => set("description", e.target.value)} />
        </label>
        {Object.entries(CHOICES).map(([key, values]) => (
          <label key={key} className="block capitalize">{key.replace("_", " ")}
            <select className={box} value={options[key as keyof Options]} onChange={(e) => set(key as keyof Options, e.target.value)}>
              {values.map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>
        ))}
        <button disabled={busy} className="w-full rounded-xl bg-violet-600 py-3 font-bold text-white disabled:opacity-50">
          {busy ? "Drawing… this can take a minute or two" : id ? "Regenerate" : "Generate"}
        </button>
        <p role="alert" className="text-rose-700">{error}</p>
      </form>
      <section className="rounded-2xl bg-violet-50 p-4 text-center">
        {busy && <progress aria-label="Generating" className="w-full" />}
        {id ? (
          <>
            <img src={imageUrl(id)} alt="Generated coloring page" className="w-full border bg-white" />
            <button onClick={() => saveImage(id, options.object_name).then(() => alert("Saved to gallery")).catch((e: Error) => setError(e.message))} className="mr-3 mt-3 rounded-xl bg-violet-600 px-5 py-2 font-bold text-white">Save to gallery</button>
            <button onClick={download} className="mt-3 rounded-xl border-2 border-violet-600 px-5 py-2 font-bold">Download image</button>
          </>
        ) : <p className="py-20 text-slate-500">Your page will appear here.</p>}
      </section>
    </main>
  );
}
