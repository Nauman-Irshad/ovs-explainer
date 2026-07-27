import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Nav } from "./components/Nav";
import { HomePage } from "./pages/HomePage";
import { ArchitecturePage } from "./pages/ArchitecturePage";
import { ClassificationPage } from "./pages/ClassificationPage";
import { CachingPage } from "./pages/CachingPage";
import { ClassifierOptsPage } from "./pages/ClassifierOptsPage";
import { InvalidationPage } from "./pages/InvalidationPage";
import { EvaluationPage } from "./pages/EvaluationPage";
import { FuturePage } from "./pages/FuturePage";

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div className="app-shell">
        <Nav />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/architecture" element={<ArchitecturePage />} />
            <Route path="/classification" element={<ClassificationPage />} />
            <Route path="/caching" element={<CachingPage />} />
            <Route path="/classifier-opts" element={<ClassifierOptsPage />} />
            <Route path="/invalidation" element={<InvalidationPage />} />
            <Route path="/evaluation" element={<EvaluationPage />} />
            <Route path="/future" element={<FuturePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
