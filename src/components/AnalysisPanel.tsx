import { Match, Standing, AIAnalysis, Prediction } from "../types";
import { generatePrediction } from "../services/geminiService";
import React, { useEffect, useState } from "react";
import { Brain, Trophy, Goal, Users, Loader2, AlertTriangle, TrendingUp, CornerDownRight, Footprints, CreditCard, RotateCw, Bot } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AnalysisPanelProps {
  match: Match | null;
  homeStanding?: Standing;
  awayStanding?: Standing;
}

export const AnalysisPanel = ({ match, homeStanding, awayStanding }: AnalysisPanelProps) => {
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"resumen" | "marcador" | "handicaps" | "goles" | "mitades" | "corners" | "disciplina">("resumen");

  useEffect(() => {
    if (match) {
      const getAnalysis = async () => {
        setAnalysis(null);
        setLoading(true);
        setError(null);
        setActiveTab("resumen");
        try {
          const result = await generatePrediction(match, homeStanding, awayStanding);
          setAnalysis(result);
        } catch (err: any) {
          console.error(err);
          setError("El análisis de IA en tiempo real no está disponible. Verifique su configuración de API.");
        } finally {
          setLoading(false);
        }
      };
      getAnalysis();
    } else {
      setAnalysis(null);
    }
  }, [match]);

  if (!match) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-zinc-50 dark:bg-midnight border-l border-zinc-200 dark:border-midnight-accent/20">
        <Brain size={48} className="text-zinc-200 dark:text-midnight-accent/30 mb-4" />
        <h3 className="text-zinc-500 dark:text-zinc-400 font-medium">Selecciona un partido para el análisis de IA</h3>
        <p className="text-zinc-400 dark:text-zinc-500 text-sm mt-2 max-w-[280px]">
          Nuestro modelo analizará el estado de forma, las clasificaciones y la historia para generar pronósticos probabilísticos.
        </p>
      </div>
    );
  }

  const getProbColor = (prob: number) => {
    const p = prob * 100;
    if (p <= 35) return "bg-rose-500";
    if (p <= 65) return "bg-amber-400";
    return "bg-emerald-500";
  };

  const getProbBg = (prob: number) => {
    const p = prob * 100;
    if (p <= 35) return "bg-rose-50/50 dark:bg-rose-950/20";
    if (p <= 65) return "bg-amber-50/50 dark:bg-amber-950/20";
    return "bg-emerald-50/50 dark:bg-emerald-950/20";
  };

  const sanitizeForm = (formStr: string) => {
    // Only keep G, E, P, W, D, L and limit to last 5
    const validChars = formStr.toUpperCase().replace(/[^GEPWDL]/g, '').split('');
    return validChars.slice(-5);
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-midnight border-l border-zinc-200 dark:border-midnight-accent/30 overflow-hidden text-zinc-900 dark:text-zinc-100">
      <div className="bg-white dark:bg-midnight p-6 border-b border-zinc-100 dark:border-midnight-accent/30 shrink-0">
        <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 mb-1">
          <Brain size={18} className="text-zinc-900 dark:text-zinc-100" />
          <h2 className="font-bold tracking-tight uppercase text-sm">Motor de Análisis IA</h2>
        </div>
        <div className="text-xs text-zinc-400 dark:text-zinc-500 font-mono mb-6">
          MODELO: GEMINI-3-FLASH • ESTADO: {loading ? "PROCESANDO..." : "LISTO"}
        </div>

        {/* Categories Tabs */}
        <div className="flex overflow-x-auto gap-4 border-b border-zinc-100 dark:border-zinc-800/50 no-scrollbar">
          <TabButton active={activeTab === 'resumen'} onClick={() => setActiveTab('resumen')}>Resumen</TabButton>
          <TabButton active={activeTab === 'marcador'} onClick={() => setActiveTab('marcador')}>Marcadores</TabButton>
          <TabButton active={activeTab === 'handicaps'} onClick={() => setActiveTab('handicaps')}>Hándicaps</TabButton>
          <TabButton active={activeTab === 'goles'} onClick={() => setActiveTab('goles')}>Goles</TabButton>
          <TabButton active={activeTab === 'mitades'} onClick={() => setActiveTab('mitades')}>Mitades</TabButton>
          <TabButton active={activeTab === 'corners'} onClick={() => setActiveTab('corners')}>Córners</TabButton>
          <TabButton active={activeTab === 'disciplina'} onClick={() => setActiveTab('disciplina')}>Disciplina</TabButton>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <Loader2 className="w-8 h-8 animate-spin text-zinc-900 mb-4" />
              <p className="text-zinc-500 font-mono text-[10px] uppercase tracking-widest">Calculando Probabilidades...</p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 bg-red-50 border border-red-100 rounded-lg text-red-600 flex items-start gap-3"
            >
              <AlertTriangle className="shrink-0 mt-0.5" size={18} />
              <div className="text-sm">{error}</div>
            </motion.div>
          ) : analysis ? (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              {activeTab === "resumen" && (
                <>
                    <div className="relative p-6 bg-zinc-900 dark:bg-zinc-900/40 rounded-[2.5rem] text-white border border-white/5 shadow-2xl overflow-hidden group">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 blur-[80px] rounded-full -mr-24 -mt-24 group-hover:bg-emerald-500/20 transition-all duration-700" />
                      
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                              <Bot size={20} className="text-emerald-500" />
                            </div>
                            <div>
                               <div className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Algoritmo Élite</div>
                               <div className="text-[9px] font-mono text-emerald-500/60 tracking-widest leading-none">V3.0 DATA ENGINE</div>
                            </div>
                          </div>
                          <div className="px-4 py-1.5 bg-emerald-500 rounded-full text-[10px] text-white font-black tracking-widest shadow-lg shadow-emerald-500/20 uppercase">
                            Premium Pick
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-end mb-10">
                          <div className="flex-1">
                            <div className="text-[10px] text-zinc-500 uppercase font-black tracking-[0.2em] mb-3">
                              {analysis.topPrediction.market}
                            </div>
                            <div className="text-4xl font-black font-mono tracking-tighter leading-none text-white group-hover:text-emerald-400 transition-colors">
                              {analysis.topPrediction.outcome}
                            </div>
                          </div>
                          <div className="flex flex-col items-end">
                            <div className="text-6xl font-black font-mono text-zinc-200 group-hover:text-emerald-500 transition-colors">
                              {Math.round(analysis.topPrediction.probability * 100)}<span className="text-3xl opacity-30">%</span>
                            </div>
                            <div className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mt-2">Probabilidad Élite</div>
                          </div>
                        </div>
                        
                        {/* Form Section */}
                        <div className="grid grid-cols-2 gap-10 pt-8 border-t border-white/5">
                          <div className="space-y-4">
                            <div className="text-[10px] uppercase text-zinc-500 font-bold tracking-[0.1em] flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                              {match.homeTeam.shortName}
                            </div>
                            <div className="flex gap-2">
                              {sanitizeForm(analysis.formAnalysis.home).map((char, i) => (
                                <FormIndicator key={i} char={char} />
                              ))}
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div className="text-[10px] uppercase text-zinc-500 font-bold tracking-[0.1em] flex items-center gap-2 justify-end">
                              {match.awayTeam.shortName}
                              <div className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                            </div>
                            <div className="flex gap-2 justify-end">
                              {sanitizeForm(analysis.formAnalysis.away).map((char, i) => (
                                <FormIndicator key={i} char={char} />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                  <MarketSection 
                    title="Resultado Final (90 min)" 
                    predictions={analysis.matchResult} 
                    icon={<Trophy size={16} />} 
                    colorHelper={getProbColor}
                    bgHelper={getProbBg}
                  />

                  <div className="pt-10 border-t border-zinc-100 dark:border-midnight-accent/20">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-zinc-900 dark:bg-midnight-accent text-white rounded-xl">
                        <Users size={16} />
                      </div>
                      <div>
                        <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-900 dark:text-zinc-100">Deep Tactical Insight</h4>
                        <p className="text-[9px] text-zinc-400 font-mono tracking-widest uppercase mt-0.5">Visión Estratégica</p>
                      </div>
                    </div>
                    <div className="relative p-8 rounded-[2rem] bg-zinc-50 dark:bg-midnight-light/50 border border-zinc-200 dark:border-midnight-accent/30 overflow-hidden">
                      <div className="absolute top-0 left-0 w-24 h-24 bg-emerald-500/5 blur-3xl rounded-full -ml-12 -mt-12" />
                      <p className="relative text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 italic font-serif">
                        "{analysis.detailedAnalysis}"
                      </p>
                      <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-midnight-accent/20 flex items-center justify-between">
                         <div className="flex -space-x-2">
                           {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-midnight bg-zinc-200 dark:bg-zinc-800" />)}
                         </div>
                         <div className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                           Verificado por Motor Élite
                         </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === "mitades" && (
                <MarketSection 
                  title="Análisis de la Primera Parte" 
                  predictions={analysis.firstHalf} 
                  icon={<RotateCw size={16} />} 
                  colorHelper={getProbColor}
                  bgHelper={getProbBg}
                />
              )}

              {activeTab === "goles" && (
                <div className="space-y-10">
                  <MarketSection 
                    title="Goles Totales del Partido" 
                    predictions={analysis.goals} 
                    icon={<Goal size={16} />} 
                    colorHelper={getProbColor}
                    bgHelper={getProbBg}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <MarketSection 
                      title={`Goles: ${match.homeTeam.shortName}`} 
                      predictions={analysis.teamGoals.home} 
                      icon={<Goal size={14} />} 
                      colorHelper={getProbColor}
                      bgHelper={getProbBg}
                    />
                    <MarketSection 
                      title={`Goles: ${match.awayTeam.shortName}`} 
                      predictions={analysis.teamGoals.away} 
                      icon={<Goal size={14} />} 
                      colorHelper={getProbColor}
                      bgHelper={getProbBg}
                    />
                  </div>
                </div>
              )}

              {activeTab === "corners" && (
                <div className="space-y-10">
                  <MarketSection 
                    title="Córners Totales" 
                    predictions={analysis.corners.total} 
                    icon={<CornerDownRight size={16} />} 
                    colorHelper={getProbColor}
                    bgHelper={getProbBg}
                  />
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <MarketSection 
                      title={`Córners: ${match.homeTeam.shortName}`} 
                      predictions={analysis.corners.home} 
                      icon={<CornerDownRight size={14} />} 
                      colorHelper={getProbColor}
                      bgHelper={getProbBg}
                    />
                    <MarketSection 
                      title={`Córners: ${match.awayTeam.shortName}`} 
                      predictions={analysis.corners.away} 
                      icon={<CornerDownRight size={14} />} 
                      colorHelper={getProbColor}
                      bgHelper={getProbBg}
                    />
                  </div>
                </div>
              )}

              {activeTab === "disciplina" && (
                <div className="space-y-10">
                  <MarketSection 
                    title="Tarjetas Totales" 
                    predictions={analysis.cards.total} 
                    icon={<CreditCard size={16} />} 
                    colorHelper={getProbColor}
                    bgHelper={getProbBg}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <MarketSection 
                      title={`Tarjetas: ${match.homeTeam.shortName}`} 
                      predictions={analysis.cards.home} 
                      icon={<CreditCard size={14} />} 
                      colorHelper={getProbColor}
                      bgHelper={getProbBg}
                    />
                    <MarketSection 
                      title={`Tarjetas: ${match.awayTeam.shortName}`} 
                      predictions={analysis.cards.away} 
                      icon={<CreditCard size={14} />} 
                      colorHelper={getProbColor}
                      bgHelper={getProbBg}
                    />
                  </div>
                  <MarketSection 
                    title="Faltas de los Equipos" 
                    predictions={analysis.fouls} 
                    icon={<Footprints size={16} />} 
                    colorHelper={getProbColor}
                    bgHelper={getProbBg}
                  />
                </div>
              )}

              {activeTab === "handicaps" && (
                <MarketSection 
                  title="Hándicap Asiático y Europeo" 
                  predictions={analysis.handicaps} 
                  icon={<Trophy size={16} />} 
                  colorHelper={getProbColor}
                  bgHelper={getProbBg}
                />
              )}

              {activeTab === "marcador" && (
                <MarketSection 
                  title="Marcador Exacto Más Probable" 
                  predictions={analysis.correctScore} 
                  icon={<Trophy size={16} />} 
                  colorHelper={getProbColor}
                  bgHelper={getProbBg}
                />
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
};

const TabButton = ({ children, active, onClick }: { children: React.ReactNode, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`
      pb-3 text-[10px] font-bold uppercase tracking-[0.15em] transition-all whitespace-nowrap
      ${active ? "text-zinc-900 dark:text-zinc-100 border-b-2 border-zinc-900 dark:border-zinc-100" : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-400"}
    `}
  >
    {children}
  </button>
);

const FormIndicator = ({ char }: { char: string, key?: React.Key }) => {
  const colors: { [key: string]: string } = {
    'W': 'bg-emerald-500 dark:bg-emerald-600', 
    'G': 'bg-emerald-500 dark:bg-emerald-600',
    'D': 'bg-amber-400 dark:bg-amber-500',   
    'E': 'bg-amber-400 dark:bg-amber-500',
    'L': 'bg-rose-500 dark:bg-rose-600',    
    'P': 'bg-rose-500 dark:bg-rose-600'
  };
  
  return (
    <div className={`w-5 h-5 rounded-sm flex items-center justify-center text-[10px] font-black text-white shadow-sm ${colors[char] || 'bg-zinc-400 dark:bg-zinc-700'}`}>
      {char}
    </div>
  );
};

const MarketSection = ({ title, predictions, icon, colorHelper, bgHelper }: { 
  title: string, 
  predictions: Prediction[], 
  icon: React.ReactNode,
  colorHelper: (prob: number) => string,
  bgHelper: (prob: number) => string
}) => {
  if (!predictions || predictions.length === 0) return null;
  
  const isMatchResult = title.toLowerCase().includes("resultado");
  const sorted = isMatchResult ? predictions : [...predictions].sort((a, b) => b.probability - a.probability);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-900 dark:text-zinc-100">{icon}</div>
        <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-900 dark:text-zinc-200">{title}</h4>
      </div>
      <div className="space-y-4">
        {sorted.map((pred, i) => (
          <div 
            key={i} 
            className={`
              group relative overflow-hidden border border-zinc-100 dark:border-zinc-800/50 rounded-xl p-5 transition-all hover:border-zinc-300 dark:hover:border-zinc-700
              ${bgHelper(pred.probability)}
            `}
          >
            {/* Probability Bar */}
            <div 
              className={`absolute bottom-0 left-0 h-1 transition-all duration-1000 ease-out ${colorHelper(pred.probability)}`} 
              style={{ width: `${pred.probability * 100}%` }} 
            />
            
            <div className="relative flex justify-between items-center h-full mb-3">
              <div className="flex flex-col">
                <span className="font-mono text-base font-black text-zinc-900 dark:text-zinc-100 tracking-tight">{pred.outcome}</span>
                <span className="text-[9px] text-zinc-500 dark:text-zinc-500 font-bold uppercase tracking-widest mt-1.5">{pred.market}</span>
              </div>
              <div className="flex flex-col items-end">
                <span className={`font-mono text-2xl font-black ${pred.probability > 0.65 ? 'text-emerald-600 dark:text-emerald-400' : pred.probability < 0.36 ? 'text-red-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {Math.round(pred.probability * 100)}%
                </span>
              </div>
            </div>
            
            <div className="relative text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-[95%]">
              {pred.reasoning}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
