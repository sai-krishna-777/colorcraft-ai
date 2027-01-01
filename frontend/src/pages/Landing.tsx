import { Link } from "react-router-dom";
import GenerateForm from "../components/GenerateForm";
import ColorSample from "../components/ColorSample";

const STEPS = [
  ["Name it", "Type any object."],
  ["Generate", "AI draws clean black outlines."],
  ["Print", "Collect pages into an A4 PDF book."],
];

export default function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-5">
      <header className="flex justify-between py-5 font-bold">
        <span>ColorCraft AI</span>
        <Link to="/dashboard" className="text-violet-700">Dashboard</Link>
      </header>
      <main>
        <section className="grid items-center gap-10 py-12 md:grid-cols-2">
          <div>
            <h1 className="mb-4 text-4xl font-black sm:text-5xl">Create Magical Coloring Pages With AI</h1>
            <p className="mb-6 text-lg text-slate-600">Turn any idea into a coloring book. Print your pages as a PDF book.</p>
            <GenerateForm />
          </div>
          <ColorSample />
        </section>
        <h2 className="text-2xl font-bold">How it will work</h2>
        <ol className="my-6 grid gap-4 sm:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="rounded-2xl bg-blue-50 p-5">
              <h3 className="font-bold">{i + 1}. {title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </main>
      <footer className="border-t py-6 text-sm text-slate-500">ColorCraft AI, a student portfolio project.</footer>
    </div>
  );
}
