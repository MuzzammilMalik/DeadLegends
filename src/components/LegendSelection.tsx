import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { legends, Legend } from "../data/legends";
import { ChevronRight, BrainCircuit } from "lucide-react";
import React, { useRef } from "react";

interface LegendSelectionProps {
  key?: string;
  onSelect: (legend: Legend) => void;
}

function LegendCard({ legend, onSelect, itemVariants }: { key?: string, legend: Legend, onSelect: (legend: Legend) => void, itemVariants: any }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      variants={itemVariants}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(legend)}
      whileHover={{ scale: 1.05, zIndex: 10 }}
      whileTap={{ scale: 0.95 }}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={`glass-panel p-8 cursor-pointer relative overflow-hidden group transition-colors duration-300 border ${
        legend.color === "blue"
          ? "hover:border-neon-blue box-glow-blue"
          : "hover:border-neon-purple box-glow-purple"
      }`}
    >
      {/* Background image effect */}
      <div
        className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-500 bg-cover bg-center mix-blend-overlay"
        style={{
          backgroundImage: `url(https://picsum.photos/seed/${legend.imageSeed}/800/600?blur=2)`,
          transform: "translateZ(-20px)",
        }}
      />

      <div className="relative z-10" style={{ transform: "translateZ(30px)" }}>
        <div className="flex justify-between items-start mb-6">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center bg-black/50 border ${
              legend.color === "blue"
                ? "border-neon-blue text-neon-blue"
                : "border-neon-purple text-neon-purple"
            }`}
          >
            <BrainCircuit className="w-6 h-6" />
          </div>
          <span className="text-xs font-orbitron tracking-widest text-gray-500 uppercase">
            ID: {legend.id.toUpperCase()}
          </span>
        </div>

        <h3
          className={`text-2xl font-bold mb-2 font-orbitron ${
            legend.color === "blue"
              ? "group-hover:text-neon-blue"
              : "group-hover:text-neon-purple"
          } transition-colors`}
        >
          {legend.name}
        </h3>

        <p className="text-sm text-gray-400 mb-4 font-orbitron tracking-wider uppercase">
          {legend.title}
        </p>

        <p className="text-gray-300 font-light mb-8 line-clamp-3">
          {legend.description}
        </p>

        <div className="flex items-center justify-between mt-auto">
          <span
            className={`text-sm font-bold tracking-widest uppercase flex items-center gap-2 ${
              legend.color === "blue"
                ? "text-neon-blue"
                : "text-neon-purple"
            }`}
          >
            Initiate Link
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function LegendSelection({ onSelect }: LegendSelectionProps) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen py-20 px-6 md:px-12 lg:px-24 relative z-10"
      style={{ perspective: "1000px" }}
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-16 text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-white text-glow-blue">
            SELECT A LEGEND
          </h2>
          <p className="text-gray-400 text-lg tracking-wide font-light">
            Choose a historical figure to initiate the neural link.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {legends.map((legend) => (
            <LegendCard key={legend.id} legend={legend} onSelect={onSelect} itemVariants={item} />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
