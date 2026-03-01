import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Legend } from "../data/legends";
import { streamLegendResponse } from "../services/geminiService";
import { Send, ArrowLeft, Loader2, User } from "lucide-react";

interface ChatInterfaceProps {
  key?: string;
  legend: Legend;
  onBack: () => void;
}

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
}

export default function ChatInterface({ legend, onBack }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [currentStream, setCurrentStream] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentStream]);

  useEffect(() => {
    // Initial greeting
    const greet = async () => {
      setIsTyping(true);
      const greeting = `Greetings, traveler of time. I am ${legend.name}. What knowledge do you seek?`;

      // Simulate typing effect for greeting
      let currentText = "";
      for (let i = 0; i < greeting.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 30));
        currentText += greeting[i];
        setCurrentStream(currentText);
      }

      setMessages([
        { id: Date.now().toString(), role: "model", text: greeting },
      ]);
      setCurrentStream("");
      setIsTyping(false);
      inputRef.current?.focus();
    };

    greet();
  }, [legend]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      text: input.trim(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    setCurrentStream("");

    try {
      // Format history for the service
      const history = messages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

      const stream = streamLegendResponse(
        legend.systemInstruction,
        history,
        userMessage.text,
      );

      let fullResponse = "";
      for await (const chunk of stream) {
        fullResponse += chunk;
        setCurrentStream(fullResponse);
      }

      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), role: "model", text: fullResponse },
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "model",
          text: "The connection is unstable. Please repeat your query.",
        },
      ]);
    } finally {
      setCurrentStream("");
      setIsTyping(false);
      inputRef.current?.focus();
    }
  };

  const colorClass =
    legend.color === "blue"
      ? "text-neon-blue border-neon-blue"
      : "text-neon-purple border-neon-purple";
  const glowClass =
    legend.color === "blue" ? "box-glow-blue" : "box-glow-purple";
  const bgGlowClass =
    legend.color === "blue" ? "bg-neon-blue/10" : "bg-neon-purple/10";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5, type: "spring" }}
      className="min-h-screen flex flex-col relative z-10 p-4 md:p-8 lg:p-12"
    >
      <div
        className={`flex-1 glass-panel flex flex-col overflow-hidden border ${colorClass} ${glowClass} max-w-5xl mx-auto w-full`}
      >
        {/* Header */}
        <div
          className={`p-6 border-b border-glass-border flex items-center justify-between bg-black/40 backdrop-blur-xl z-20`}
        >
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-300" />
            </button>
            <div
              className={`w-12 h-12 rounded-full border ${colorClass} flex items-center justify-center overflow-hidden relative`}
            >
              <div
                className={`absolute inset-0 ${bgGlowClass} animate-pulse`}
              />
              <span
                className={`font-orbitron font-bold text-xl ${colorClass.split(" ")[0]}`}
              >
                {legend.name.charAt(0)}
              </span>
            </div>
            <div>
              <h2
                className={`text-xl font-bold font-orbitron ${colorClass.split(" ")[0]}`}
              >
                {legend.name.toUpperCase()}
              </h2>
              <p className="text-xs text-gray-400 font-orbitron tracking-widest uppercase flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${legend.color === "blue" ? "bg-neon-blue" : "bg-neon-purple"} animate-pulse`}
                />
                Neural Link Active
              </p>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 hide-scrollbar relative">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none" />

          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`flex gap-4 max-w-[80%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center border ${
                      msg.role === "user"
                        ? "border-gray-500 bg-gray-800"
                        : `${colorClass} ${bgGlowClass}`
                    }`}
                  >
                    {msg.role === "user" ? (
                      <User className="w-5 h-5 text-gray-300" />
                    ) : (
                      <span className="font-orbitron font-bold">
                        {legend.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div
                    className={`p-4 rounded-2xl ${
                      msg.role === "user"
                        ? "bg-white/10 border border-white/20 text-white rounded-tr-none"
                        : `${bgGlowClass} border ${colorClass} text-gray-100 rounded-tl-none ${glowClass}`
                    }`}
                  >
                    <p className="whitespace-pre-wrap font-light leading-relaxed">
                      {msg.text}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}

            {currentStream && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="flex gap-4 max-w-[80%] flex-row">
                  <div
                    className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center border ${colorClass} ${bgGlowClass}`}
                  >
                    <span className="font-orbitron font-bold">
                      {legend.name.charAt(0)}
                    </span>
                  </div>
                  <div
                    className={`p-4 rounded-2xl ${bgGlowClass} border ${colorClass} text-gray-100 rounded-tl-none ${glowClass}`}
                  >
                    <p className="whitespace-pre-wrap font-light leading-relaxed typing-cursor">
                      {currentStream}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {isTyping && !currentStream && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="flex gap-4 max-w-[80%] flex-row">
                  <div
                    className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center border ${colorClass} ${bgGlowClass}`}
                  >
                    <Loader2
                      className={`w-5 h-5 animate-spin ${colorClass.split(" ")[0]}`}
                    />
                  </div>
                  <div
                    className={`p-4 rounded-2xl ${bgGlowClass} border ${colorClass} text-gray-100 rounded-tl-none flex items-center gap-2`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${legend.color === "blue" ? "bg-neon-blue" : "bg-neon-purple"} animate-bounce`}
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className={`w-2 h-2 rounded-full ${legend.color === "blue" ? "bg-neon-blue" : "bg-neon-purple"} animate-bounce`}
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className={`w-2 h-2 rounded-full ${legend.color === "blue" ? "bg-neon-blue" : "bg-neon-purple"} animate-bounce`}
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-glass-border bg-black/40 backdrop-blur-xl z-20">
          <div className="relative flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={`Transmit message to ${legend.name}...`}
              className={`w-full bg-black/50 border border-glass-border rounded-full py-4 pl-6 pr-16 text-white font-light focus:outline-none focus:border-${legend.color === "blue" ? "neon-blue" : "neon-purple"} transition-colors ${
                legend.color === "blue"
                  ? "focus:shadow-[0_0_15px_rgba(0,243,255,0.3)]"
                  : "focus:shadow-[0_0_15px_rgba(188,19,254,0.3)]"
              }`}
              disabled={isTyping}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className={`absolute right-2 p-3 rounded-full ${
                !input.trim() || isTyping
                  ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                  : legend.color === "blue"
                    ? "bg-neon-blue text-black hover:bg-white"
                    : "bg-neon-purple text-white hover:bg-white hover:text-black"
              } transition-colors`}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
