import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createPdf, imageUrl, Item, listGallery } from "../services/api";

export default function Book() {
  const [gallery, setGallery] = useState<Item[]>([]);
  const [pages, setPages] = useState<Item[]>([]);
  const [book, setBook] = useState({ title: "My Coloring Book", creator: "", paper: "a4", orientation: "portrait", cover: true, page_numbers: true });
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { listGallery("").then(setGallery).catch((e: Error) => setError(e.message)); }, []);

  const change = (next: Item[]) => { setPages(next); setUrl(""); };
  const set = (values: Partial<typeof book>) => { setBook({ ...book, ...values }); setUrl(""); };
  const move = (i: number, by: number) => {
    const next = [...pages];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    change(next);
  };
  const build = () => {
    setError("");
    createPdf({ ...book, ids: pages.map((p) => p.id) })
      .then((blob) => setUrl(URL.createObjectURL(blob)))
      .catch((e: Error) => setError(e.message));
  };
  const box = "w-full rounded-xl border px-3 py-2";

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <Link to="/dashboard" className="text-violet-700">Back to dashboard</Link>
      <h1 className="text-3xl font-black">Coloring book builder</h1>
      <h2 className="font-bold">Click a saved page to add it</h2>
      {!gallery.length && <p>Your gallery is empty.</p>}
      <div className="flex gap-2 overflow-x-auto">
        {gallery.map((g) => (
          <button key={g.id} className="w-24 shrink-0 border" onClick={() => !pages.some((p) => p.id === g.id) && change([...pages, g])}>
            <img src={imageUrl(g.id)} alt={g.name} />{g.name}
          </button>
        ))}
      </div>
      <ol className="space-y-2">
        {pages.map((p, i) => (
          <li key={p.id} className="flex items-center gap-3 rounded-xl border p-2">
            <img src={imageUrl(p.id)} alt="" className="w-12" />
            <span className="flex-1">{i + 1}. {p.name}</span>
            <button disabled={i === 0} onClick={() => move(i, -1)}>Up</button>
            <button disabled={i === pages.length - 1} onClick={() => move(i, 1)}>Down</button>
            <button className="text-rose-700" onClick={() => change(pages.filter((x) => x.id !== p.id))}>Remove</button>
          </li>
        ))}
      </ol>
      <label className="block">Book title<input maxLength={80} className={box} value={book.title} onChange={(e) => set({ title: e.target.value })} /></label>
      <label className="block">Creator (optional)<input maxLength={80} className={box} value={book.creator} onChange={(e) => set({ creator: e.target.value })} /></label>
      <label className="block">Paper<select className={box} value={book.paper} onChange={(e) => set({ paper: e.target.value })}><option value="a4">A4</option><option value="letter">Letter</option></select></label>
      <label className="block">Orientation<select className={box} value={book.orientation} onChange={(e) => set({ orientation: e.target.value })}><option>portrait</option><option>landscape</option></select></label>
      <label className="mr-6"><input type="checkbox" checked={book.cover} onChange={(e) => set({ cover: e.target.checked })} /> Cover page</label>
      <label><input type="checkbox" checked={book.page_numbers} onChange={(e) => set({ page_numbers: e.target.checked })} /> Page numbers</label>
      <p role="alert" className="text-rose-700">{error}</p>
      <button disabled={!pages.length} onClick={build} className="rounded-xl bg-violet-600 px-6 py-3 font-bold text-white disabled:opacity-50">Preview PDF</button>
      {url && (
        <>
          <a href={url} download="coloring-book.pdf" className="ml-4 font-bold underline">Download PDF</a>
          <iframe title="Book preview" src={url} className="h-[70vh] w-full border" />
        </>
      )}
    </main>
  );
}
