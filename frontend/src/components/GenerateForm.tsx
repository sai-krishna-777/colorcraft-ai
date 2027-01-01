import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function GenerateForm({ initial = "" }: { initial?: string }) {
  const [name, setName] = useState(initial);
  const navigate = useNavigate();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/generate?object=${encodeURIComponent(name)}`);
  };
  return (
    <form onSubmit={submit} className="flex max-w-xl flex-col gap-2 sm:flex-row">
      <input aria-label="Object to draw" required maxLength={60} value={name}
        onChange={(e) => setName(e.target.value)} placeholder="Elephant, rose, dinosaur…"
        className="flex-1 rounded-xl border-2 border-slate-800 px-4 py-3" />
      <button className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-bold text-white">
        <Sparkles size={18} /> Choose options
      </button>
    </form>
  );
}
