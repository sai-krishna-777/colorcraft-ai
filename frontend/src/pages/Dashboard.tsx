import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Home, LayoutDashboard } from "lucide-react";
import GenerateForm from "../components/GenerateForm";
import { getStatus } from "../services/api";

const CATEGORIES = ["Elephant", "Butterfly", "Rose", "Aeroplane", "Apple", "Dinosaur"];

export default function Dashboard() {
  const picked = useSearchParams()[0].get("object") ?? "";
  const [server, setServer] = useState("Checking server…");

  useEffect(() => {
    getStatus()
      .then((s) => setServer(s.api_key_configured ? "Server connected. API key found." : "Server connected. No API key yet."))
      .catch((e: Error) => setServer(e.message));
  }, []);

  return (
    <div className="min-h-screen md:flex">
      <nav className="flex gap-4 bg-violet-50 p-5 md:w-52 md:flex-col">
        <Link to="/" className="flex gap-2"><Home size={20} /> Home</Link>
        <Link to="/dashboard" className="flex gap-2 font-bold"><LayoutDashboard size={20} /> Dashboard</Link>
        <Link to="/bulk">Bulk generator</Link>
        <Link to="/gallery">Gallery</Link>
        <Link to="/book">Book builder</Link>
        <Link to="/settings">Settings</Link>
      </nav>
      <main className="flex-1 space-y-8 p-6">
        <div>
          <h1 className="text-3xl font-black">Welcome back</h1>
          <p className="text-slate-500">{server}</p>
        </div>
        <section>
          <h2 className="mb-3 font-bold">Quick generate</h2>
          <GenerateForm key={picked} initial={picked} />
        </section>
        <section>
          <h2 className="mb-3 font-bold">Try an idea</h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Link key={c} to={`?object=${c}`} className="rounded-full border px-4 py-2 hover:bg-blue-50">{c}</Link>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-dashed p-8 text-slate-500">
          <h2 className="font-bold">Your pages</h2>
          <p>Find saved pages in the Gallery and usage on the Settings page.</p>
        </section>
      </main>
    </div>
  );
}
