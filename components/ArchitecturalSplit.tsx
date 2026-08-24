"use client";

import { motion } from "framer-motion";
import { Globe, Cpu, Database } from "lucide-react";

export default function ArchitecturalSplit() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 py-12 text-left">
      <div className="text-center mb-16">
        <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-400">System Architecture</h2>
        <h3 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
          How the Audit Engine <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Splits & Processes</span>
        </h3>
        <p className="mt-3 text-gray-400 max-w-xl mx-auto">A seamless pipeline running between your Next.js frontend and Python backend.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
        
        {/* Layer 1: Frontend */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="group relative rounded-3xl border border-white/10 bg-gradient-to-b from-white/5 to-transparent p-8 backdrop-blur-xl transition-all hover:border-cyan-500/50 hover:shadow-[0_0_30px_rgba(34,211,238,0.15)]"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400 mb-6 group-hover:scale-110 transition-transform">
            <Globe size={28} />
          </div>
          <span className="text-xs font-mono font-semibold text-cyan-400">STAGE 01</span>
          <h4 className="text-xl font-bold text-white mt-1 mb-3">Target Payload</h4>
          <p className="text-sm text-gray-400 leading-relaxed">
            Users paste any domain into the Next.js search interface, initiating a secure asynchronous request payload.
          </p>
        </motion.div>

        {/* Layer 2: Bridge */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="group relative rounded-3xl border border-white/10 bg-gradient-to-b from-white/5 to-transparent p-8 backdrop-blur-xl transition-all hover:border-blue-500/50 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400 mb-6 group-hover:scale-110 transition-transform">
            <Cpu size={28} />
          </div>
          <span className="text-xs font-mono font-semibold text-blue-400">STAGE 02</span>
          <h4 className="text-xl font-bold text-white mt-1 mb-3">Django Parsing</h4>
          <p className="text-sm text-gray-400 leading-relaxed">
            The Python backend parses target DOM trees, extracts link counts, and verifies security and robots.txt headers.
          </p>
        </motion.div>

        {/* Layer 3: AI Intelligence */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="group relative rounded-3xl border border-white/10 bg-gradient-to-b from-white/5 to-transparent p-8 backdrop-blur-xl transition-all hover:border-indigo-500/50 hover:shadow-[0_0_30px_rgba(99,102,241,0.15)]"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
            <Database size={28} />
          </div>
          <span className="text-xs font-mono font-semibold text-indigo-400">STAGE 03</span>
          <h4 className="text-xl font-bold text-white mt-1 mb-3">Live Visualization</h4>
          <p className="text-sm text-gray-400 leading-relaxed">
            Calculated metrics and actionable insights flow back instantly to render dynamic score rings and specs.
          </p>
        </motion.div>

      </div>
    </section>
  );
}