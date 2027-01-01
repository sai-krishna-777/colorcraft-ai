import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStatus, listGallery } from "../services/api";

export default function Settings() {
  const [key, setKey] = useState(localStorage.getItem("accessKey") ?? "");
  const [info, setInfo] = useState("Checking…");
  useEffect(() => {
    Promise.all([getStatus(), listGallery("")])
      .then(([s, pages]) => setInfo(`Image service ${s.api_key_configured ? "configured" : "not configured"}. Saved pages: ${pages.length}.`))
      .catch((e: Error) => setInfo(e.message));
  }, []);
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <Link to="/dashboard" className="text-violet-700">Back to dashboard</Link>
      <h1 className="text-3xl font-black">Settings</h1>
      <p>{info}</p>
      <label className="block">Access key (only if your server requires one)
        <input type="password" value={key} className="w-full rounded-xl border px-3 py-2"
          onChange={(e) => { setKey(e.target.value); localStorage.setItem("accessKey", e.target.value); }} />
      </label>
    </main>
  );
}
