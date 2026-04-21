import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import SupportDesk from "./pages/SupportDesk";
import KnowledgeBase from "./pages/KnowledgeBase";
import VoiceAssistant from "./pages/VoiceAssistant";

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-shell">
        <Routes>
          <Route path="/" element={<SupportDesk />} />
          <Route path="/knowledge" element={<KnowledgeBase />} />
          <Route path="/voice" element={<VoiceAssistant />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
