import { Card } from "@/components/ui/card";
import { Brain, Cpu, Database, Zap, Users, Wrench, Repeat, Search, Sparkles, Award, Quote, ShieldCheck } from "lucide-react";

export function TechniquesSection() {

  const techniques = [
    {
      id: "SYS-01",
      title: "Multi-Agent AI System",
      description: "19-agent hierarchical architecture built on a dependency-aware DAG, orchestrating core processes and expandable theme-specific agents.",
      icon: Users,
      isNovel: true,
      color: "text-violet-500 bg-violet-50 border-violet-100",
      tilt: "-rotate-1",
    },
    {
      id: "AGT-02",
      title: "Agentic & Intelligent Search",
      description: "Combines ReAct-based query planning with neural semantic reranking to autonomously formulate strategies and prioritize high-relevance results.",
      color: "text-fuchsia-500 bg-fuchsia-50 border-fuchsia-100",
      tilt: "rotate-1",
      icon: Search,
    },
    {
      id: "NLP-03",
      title: "Hybrid Sentiment Analysis",
      description: "Hybrid ensemble combining RoBERTa (social media-optimized) with Gemini LLM for sentiment analysis, achieving 60%+ model agreement rate and 98% ensemble accuracy.",
      color: "text-blue-500 bg-blue-50 border-blue-100",
      tilt: "-rotate-1",
      icon: Brain,
    },
    {
      id: "AML-04",
      title: "Semantic Similarity",
      description: "Semantic similarity using BGE sentence transformers for efficient document retrieval, enabling real-time content classification and clustering.",
      color: "text-emerald-500 bg-emerald-50 border-emerald-100",
      tilt: "rotate-2",
      icon: Cpu,
    },
    {
      id: "CTX-05",
      title: "Temporal-Aware Context Engineering",
      description: "Agentic seasonal query generation that dynamically tailors search based on civic calendar patterns (Panagbenga in February, typhoons in June).",
      icon: Wrench,
      isNovel: true,
      color: "text-amber-500 bg-amber-50 border-amber-100",
      tilt: "-rotate-2",
    },
    {
      id: "RAG-06",
      title: "Retrieval Augmented Gen.",
      description: "Knowledge retrieval from internal memory, cross-reference verification, and fact-checking integration with external APIs.",
      color: "text-cyan-500 bg-cyan-50 border-cyan-100",
      tilt: "rotate-1",
      icon: Database,
    },
    {
      id: "CYC-07",
      title: "Self-Learning Cyclic RAG",
      description: "Cyclic memory with two learning loops: Memory Persistence consolidates insights to long-term storage, Smart Reuse caches enriched analysis for 81% API savings and 35% speedup.",
      icon: Repeat,
      isNovel: true,
      color: "text-indigo-500 bg-indigo-50 border-indigo-100",
      tilt: "-rotate-1",
    },
    {
      id: "CRD-08",
      title: "Hierarchical Sub-Agent Spawning for Hinaing Verification",
      description: "Parent agent spawns 5 independent sub-agents for source quality filtering: domain trust, cross-reference, fact-check, LLM analysis, and web verification.",
      icon: Zap,
      isNovel: true,
      color: "text-rose-500 bg-rose-50 border-rose-100",
      tilt: "rotate-2",
    },
    {
      id: "FTH-09",
      title: "Contextual Faithfulness Verification Agent",
      description: "FaithfulnessAgent extracts claims and verifies them against source documents using NLI, measuring hallucination rate and source attribution.",
      icon: ShieldCheck,
      isNovel: true,
      color: "text-amber-500 bg-amber-50 border-amber-100",
      tilt: "-rotate-1",
    },
    {
      id: "CIT-10",
      title: "Credibility-Weighted Attribution (Neuro-Symbolic)",
      description: "Neuro-symbolic constrained generation: sources ranked by the 5-signal credibility ensemble (Tavily web verification, Google Fact Check, VSEE consensus) are prioritized by the narrative generator, and every citation carries its provenance: [Src: pia.gov.ph | Cred: 0.95 | Sent: Positive | Verified].",
      icon: Quote,
      isNovel: true,
      color: "text-teal-500 bg-teal-50 border-teal-100",
      tilt: "rotate-1",
    },
    {
      id: "VSEE-11",
      title: "Vector-Symbolic Epistemic Entailment",
      description: "Mathematical bypass of external APIs when internal consensus is strong (crossref ≥0.70, domain ≥0.45), solving Infused Logic Knowledge Graph by Wuhan University without heavy symbolic logic.",
      icon: Zap,
      isNovel: true,
      color: "text-orange-500 bg-orange-50 border-orange-100",
      tilt: "rotate-1",
    },
    {
      id: "TRF-12",
      title: "Temporal-Aware Rank Fusion",
      description: "Hybrid search combining dense + BM25 with temporal boosting for seasonal relevance (Panagbenga, typhoon season, holidays).",
      icon: Repeat,
      isNovel: true,
      color: "text-lime-500 bg-lime-50 border-lime-100",
      tilt: "-rotate-1",
    },
    {
      id: "MEM-13",
      title: "Self-Learning Concern Memory",
      description: "6 isolated Qdrant collections with 7-day TTL auto-regeneration, creating adaptive agents that learn from previous cycles.",
      icon: Database,
      isNovel: true,
      color: "text-indigo-500 bg-indigo-50 border-indigo-100",
      tilt: "rotate-2",
    },
  ];

  return (
    <section id="techniques" className="relative bg-slate-50 py-24 border-t border-slate-200">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 xl:px-8">
        <div className="mb-20 max-w-2xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center justify-center -space-x-px rounded-md border border-slate-200 bg-white p-1 shadow-sm">
            <span className="px-3 py-1 text-[10px] font-mono font-medium uppercase tracking-widest text-brand-from">System Architecture</span>
          </div>
          <h2 className="text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            <span className="brand-gradient bg-clip-text text-transparent">Agentic AI Engineering</span> for Civic Intelligence
          </h2>
          <p className="text-pretty text-lg text-slate-600 leading-relaxed">
            Hinaing combines hierarchical multi-agent orchestration with temporal-aware context engineering to transform unstructured social media noise into structured, actionable civic intelligence.
          </p>
        </div>

        <div className="mb-10 flex flex-wrap items-center justify-center gap-4">
          <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 backdrop-blur-sm">
            <Sparkles className="h-3 w-3 animate-pulse motion-reduce:animate-none" />
            <span>9 Novel Research Contributions</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 backdrop-blur-sm">
            <Award className="h-3 w-3" />
            <span>Complete Working System</span>
          </div>
          <div className="h-px w-8 bg-slate-200 hidden sm:block" />
          <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">
            Verified by Researchers with Claude Opus 4.5 and Gemini 3.1 Pro
          </p>
        </div>

        {/* Technical Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {techniques.map((technique, index) => {
            const Icon = technique.icon;
            // Check if this is the last item and would be alone on its row
            const isLastItem = index === techniques.length - 1;
            const shouldCenter = isLastItem && techniques.length % 4 === 1;
            
            return (
              <Card
                key={technique.id}
                className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition-[transform,border-color,box-shadow] duration-200 ease-out hover:z-20 hover:border-brand-to/40 hover:shadow-[0_12px_32px_-16px_rgb(var(--brand-from-rgb)_/_0.25)] motion-lift motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 ${technique.tilt} ${shouldCenter ? 'lg:col-start-2 lg:col-span-2 lg:mx-auto lg:w-full' : ''}`}
              >
                {/* The gloss catches the light as the card turns, so the sheet
                    reads as stock rather than plastic. */}
                <div className="absolute inset-0 bg-gradient-to-br from-brand-from/10 via-transparent to-transparent opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 motion-reduce:transition-none motion-reduce:group-hover:opacity-100" />
                {/* ID & Status Chip */}
                <div className="relative z-10 mb-6 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-slate-400 transition-colors duration-200 ease-out group-hover:text-brand-from motion-reduce:transition-none">
                    {technique.id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider ring-1 ring-inset transition-colors duration-150 ease-out motion-reduce:transition-none ${
                      technique.isNovel
                        ? "bg-emerald-50 text-emerald-600 ring-emerald-600/20 group-hover:bg-emerald-500 group-hover:text-white"
                        : "bg-slate-100 text-slate-600 ring-slate-300 group-hover:bg-slate-900 group-hover:text-white"
                    }`}
                  >
                    {technique.isNovel ? (
                      <Sparkles className="h-2 w-2" aria-hidden="true" />
                    ) : (
                      <Award className="h-2 w-2" aria-hidden="true" />
                    )}
                    {technique.isNovel ? "Novel" : "Completed"}
                  </span>
                </div>

                <div className={`relative z-10 mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl border shadow-sm transition-[background-color,color,transform,border-color] duration-200 ease-out group-hover:scale-110 group-hover:rotate-6 group-hover:border-brand-to/40 group-hover:brand-gradient group-hover:text-white motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0 ${technique.color}`}>
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>

                <h3 className="relative z-10 mb-2 text-base font-bold text-slate-900 transition-colors duration-200 ease-out group-hover:text-brand-from motion-reduce:transition-none">
                  {technique.title}
                </h3>
                <p className="relative z-10 text-sm leading-relaxed text-slate-600">
                  {technique.description}
                </p>
              </Card>
            );
          })}
        </div>

        <div className="mt-16 space-y-8">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            <div className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-200">
              <div className="text-2xl font-bold text-brand-from">98%</div>
              <div className="text-xs text-slate-500 mt-1">Sentiment Accuracy</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-200">
              <div className="text-2xl font-bold text-emerald-600">19</div>
              <div className="text-xs text-slate-500 mt-1">Specialized Agents</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-200">
              <div className="text-2xl font-bold text-blue-600">5</div>
              <div className="text-xs text-slate-500 mt-1">Verification Signals</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-200">
              <div className="text-2xl font-bold text-rose-600">7</div>
              <div className="text-xs text-slate-500 mt-1">Core Pipeline Nodes</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-200">
              <div className="text-2xl font-bold text-brand-from">81%</div>
              <div className="text-xs text-slate-500 mt-1">API Cost Reduction (Smart Reuse)</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-200">
              <div className="text-2xl font-bold text-cyan-600">35%</div>
              <div className="text-xs text-slate-500 mt-1">Speed Improvement (Smart Reuse)</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-200">
              <div className="text-2xl font-bold text-amber-600">100%</div>
              <div className="text-xs text-slate-500 mt-1">Contextual Faithfulness (Production)</div>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-200">
              <div className="text-2xl font-bold text-amber-600">100%</div>
              <div className="text-xs text-slate-500 mt-1">Citation Rate (Production)</div>
            </div>
            {/* 0% Hallucination and 97% Agentic Verification Rate - Centered, same size as other metrics */}
            <div className="md:col-span-3 lg:col-span-4">
              <div className="flex justify-center gap-4">
                <div className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-200 flex-1 max-w-[245px]">
                  <div className="text-2xl font-bold text-slate-600">0%</div>
                  <div className="text-xs text-slate-500 mt-1">Fabrication Hallucination (Production)</div>
                </div>
                <div className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-200 flex-1 max-w-[245px]">
                  <div className="text-2xl font-bold text-indigo-600">97%</div>
                  <div className="text-xs text-slate-500 mt-1">Agentic Verification Rate (Production)</div>
                </div>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 backdrop-blur px-4 py-1.5 text-[10px] font-mono font-semibold text-brand-from shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              SYSTEM_STATUS: ONLINE // 99.9% UPTIME
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}




