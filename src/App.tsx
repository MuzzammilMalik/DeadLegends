import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import LandingPage from "./components/LandingPage";
import LegendSelection from "./components/LegendSelection";
import ChatInterface from "./components/ChatInterface";
import ParticleBackground from "./components/ParticleBackground";
import CustomCursor from "./components/CustomCursor";
import { Legend } from "./data/legends";

type Page = "landing" | "selection" | "chat";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("landing");
  const [selectedLegend, setSelectedLegend] = useState<Legend | null>(null);

  const handleStart = () => {
    setCurrentPage("selection");
  };

  const handleSelectLegend = (legend: Legend) => {
    setSelectedLegend(legend);
    setCurrentPage("chat");
  };

  const handleBackToSelection = () => {
    setSelectedLegend(null);
    setCurrentPage("selection");
  };

  return (
    <div className="relative min-h-screen bg-dark-bg text-white font-space overflow-hidden selection:bg-neon-purple/30">
      <CustomCursor />
      <ParticleBackground />

      <AnimatePresence mode="wait">
        {currentPage === "landing" && (
          <LandingPage key="landing" onStart={handleStart} />
        )}

        {currentPage === "selection" && (
          <LegendSelection key="selection" onSelect={handleSelectLegend} />
        )}

        {currentPage === "chat" && selectedLegend && (
          <ChatInterface
            key="chat"
            legend={selectedLegend}
            onBack={handleBackToSelection}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
