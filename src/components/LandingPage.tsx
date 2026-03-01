import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface LandingPageProps {
  key?: string;
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="min-h-screen flex flex-col items-center justify-center relative z-10 p-6"
    >
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8, type: "spring" }}
        className="text-center max-w-4xl"
      >
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple text-glow-blue">
          TALK TO DEAD LEGENDS
        </h1>

        <p className="text-xl md:text-2xl text-gray-300 mb-12 font-light tracking-wide max-w-2xl mx-auto">
          Converse with the greatest minds in history. Step into the digital
          time portal and awaken the past.
        </p>

        <motion.button
          whileHover={{
            scale: 1.05,
            boxShadow: "0 0 25px rgba(188, 19, 254, 0.6)",
          }}
          whileTap={{ scale: 0.95 }}
          onClick={onStart}
          className="relative group overflow-hidden rounded-full px-8 py-4 bg-glass border border-neon-purple text-white font-orbitron font-bold text-lg tracking-widest uppercase transition-all duration-300"
        >
          <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-neon-blue to-neon-purple opacity-0 group-hover:opacity-20 transition-opacity duration-300"></span>
          <span className="relative flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-neon-blue" />
            Start Talking
          </span>
        </motion.button>
      </motion.div>

      {/* Decorative elements */}
      <div className="absolute top-1/4 left-10 w-32 h-32 bg-neon-blue rounded-full mix-blend-screen filter blur-[100px] opacity-30 animate-pulse"></div>
      <div
        className="absolute bottom-1/4 right-10 w-48 h-48 bg-neon-purple rounded-full mix-blend-screen filter blur-[120px] opacity-20 animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>
    </motion.div>
  );
}
