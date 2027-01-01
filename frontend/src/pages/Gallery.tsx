import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { imageUrl, Item, listGallery, removeImage } from "../services/api";

export default function Gallery() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const load = () => listGallery(q).then(setItems).catch((e: Error) => setError(e.message));
  useEffect(() => { load(); }, [q]);

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <Link to="/dashboard" className="text-violet-700">Back to dashboard</Link>
      <h1 className="text-3xl font-black">Gallery</h1>
      <input aria-label="Search" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded-xl border px-3 py-2" />
      <p role="alert" className="text-rose-700">{error}</p>
      {!items.length && <p className="text-slate-500">No saved pages found.</p>}
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((item) => (
          <li key={item.id} className="rounded-xl border p-2">
            <img src={imageUrl(item.id)} alt={item.name} className="w-full" />
            <p className="font-bold">{item.name}</p>
            <a href={`${imageUrl(item.id)}/jpeg`} className="mr-3 text-violet-700">Download</a>
            <button className="text-rose-700" onClick={() => {
              if (confirm(`Delete ${item.name}?`)) removeImage(item.id).then(load).catch((e: Error) => setError(e.message));
            }}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
