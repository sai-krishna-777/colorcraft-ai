import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Generator from "./pages/Generator";
import Gallery from "./pages/Gallery";
import Bulk from "./pages/Bulk";
import Book from "./pages/Book";
import Settings from "./pages/Settings";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/book" element={<Book />} />
      <Route path="/bulk" element={<Bulk />} />
      <Route path="/generate" element={<Generator />} />
      <Route path="*" element={<Landing />} />
    </Routes>
  </BrowserRouter>,
);
