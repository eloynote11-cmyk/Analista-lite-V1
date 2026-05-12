import React, { useState } from 'react';
import { Bot, ChevronRight, ChevronLeft, RotateCcw, Sparkles, TrendingUp, Zap, Calendar, Wallet, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Match } from '../types';
import { generateAssistantResponse } from '../services/geminiService';

interface AIAsistenteProps {
  matches: { 
    premierLeague: Match[], 
    laLiga: Match[], 
    bundesliga: Match[], 
    serieA: Match[],
    ligue1: Match[],
    worldCup: Match[] 
  };
}

type Step = 'amount' | 'type' | 'subtype' | 'dates' | 'result';

interface AIResponse {
  title: string;
  selections: {
    teams: string;
    market: string;
    quota: number;
    reason: string;
  }[];
  totalQuota: number;
  stake: number;
  netProfit: number;
  totalPayout: number;
  confidence: number;
  eliteJustification: string;
}

export const AIAsistente = ({ matches }: AIAsistenteProps) => {
  const [step, setStep] = useState<Step>('amount');
  const [loading, setLoading] = useState(false);
  const [selections, setSelections] = useState({
    amount: '',
    type: '',
    subType: '',
    dateFrom: new Date().toISOString().split('T')[0],
    dateTo: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });
  const [response, setResponse] = useState<AIResponse | null>(null);

  const reset = () => {
    setStep('amount');
    setSelections({ 
      amount: '', 
      type: '', 
      subType: '', 
      dateFrom: new Date().toISOString().split('T')[0],
      dateTo: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
    setResponse(null);
  };

  const handleFinish = async () => {
    setStep('result');
    setLoading(true);
    try {
      const datesRange = `Desde ${selections.dateFrom} hasta ${selections.dateTo}`;
      const res = await generateAssistantResponse(matches, { ...selections, dates: datesRange });
      setResponse(res);
    } catch (error) {
      console.error(error);
      setResponse(null);
    } finally {
      setLoading(false);
    }
  };

  const renderProgress = () => {
    const steps: Step[] = ['amount', 'type', 'subtype', 'dates', 'result'];
    const currentIndex = steps.indexOf(step);
    
    return (
      <div className="flex gap-1 mb-8">
        {steps.slice(0, 4).map((_, i) => (
          <div 
            key={i} 
            className={`h-1.5 flex-1 rounded-full transition-all duration-700 ${i <= currentIndex ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'bg-zinc-200 dark:bg-midnight-accent'}`} 
          />
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-zinc-50 dark:bg-midnight">
      <div className="p-6 border-b border-zinc-200 dark:border-midnight-accent/20 bg-white dark:bg-midnight-light shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500 rounded-2xl shadow-xl shadow-emerald-500/20">
              <Bot size={24} className="text-white" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight dark:text-zinc-100 uppercase">Configurador Inteligente</h3>
              <p className="text-[10px] text-zinc-400 font-mono tracking-widest leading-none mt-1">SISTEMA ÉLITE • V3.0</p>
            </div>
          </div>
          <button onClick={reset} className="p-2.5 hover:bg-zinc-100 dark:hover:bg-midnight-accent/40 rounded-2xl transition-all text-zinc-400">
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 flex flex-col items-center no-scrollbar">
        <div className="w-full max-w-sm">
          {renderProgress()}

          <AnimatePresence mode="wait">
            {step === 'amount' && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="space-y-6"
              >
                <StepHeader icon={<Wallet className="text-emerald-500" />} title="Inversión Inicial" subtitle="¿Qué cantidad de capital quieres asignar a esta estrategia?" />
                <div className="relative group">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-2xl text-emerald-500/50">€</span>
                  <input 
                    autoFocus
                    type="number" 
                    placeholder="0.00"
                    className="w-full p-8 pl-12 rounded-[2.5rem] border-4 border-zinc-100 dark:border-midnight-accent/30 bg-white dark:bg-midnight-light/50 text-4xl font-black focus:border-emerald-500 transition-all outline-none dark:text-white placeholder:text-zinc-200 dark:placeholder:text-zinc-800"
                    onChange={(e) => setSelections({...selections, amount: e.target.value})}
                    onKeyPress={(e) => e.key === 'Enter' && selections.amount && setStep('type')}
                  />
                </div>
                <button 
                  disabled={!selections.amount}
                  onClick={() => setStep('type')}
                  className="w-full p-6 bg-zinc-900 dark:bg-emerald-500 text-white rounded-[2rem] font-black text-lg flex items-center justify-center gap-3 disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-emerald-500/20"
                >
                  Siguiente Paso <ChevronRight size={20} />
                </button>
              </motion.div>
            )}

            {step === 'type' && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <StepHeader icon={<Zap className="text-amber-500" />} title="Arquitectura" subtitle="Define si quieres una apuesta única o un sistema combinado." />
                  <OptionButton active={selections.type === 'Simple'} onClick={() => setSelections({...selections, type: 'Simple'})} label="Apuesta Simple" sub="Un solo pronóstico de máxima confianza." />
                  <OptionButton active={selections.type === 'Combinada'} onClick={() => setSelections({...selections, type: 'Combinada'})} label="Combinada Élite" sub="Sinergia de varios eventos para multiplicar valor." />
                </div>
                
                <div className="flex gap-4 pt-4">
                  <button onClick={() => setStep('amount')} className="flex-1 p-5 rounded-[2rem] border-2 border-zinc-200 dark:border-midnight-accent/40 font-bold text-sm flex items-center justify-center gap-2 dark:text-zinc-400">
                    <ChevronLeft size={18} /> Atrás
                  </button>
                  <button disabled={!selections.type} onClick={() => setStep('subtype')} className="flex-[2] p-5 bg-zinc-900 dark:bg-emerald-500 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all">
                    Continuar <ChevronRight size={18} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'subtype' && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <StepHeader icon={<TrendingUp className="text-indigo-500" />} title={selections.type === 'Simple' ? "Rango de Cuota" : "Nivel de Agresión"} subtitle="Ajusta el equilibrio entre seguridad y retorno." />
                  {selections.type === 'Simple' ? (
                    <>
                      <OptionButton active={selections.subType === '1.50'} onClick={() => setSelections({...selections, subType: '1.50'})} label="Cuota 1.50" sub="Búsqueda de rentabilidad constante." />
                      <OptionButton active={selections.subType === '1.85'} onClick={() => setSelections({...selections, subType: '1.85'})} label="Cuota 1.85" sub="Riesgo calculado con valor optimizado." />
                      <OptionButton active={selections.subType === '2.25'} onClick={() => setSelections({...selections, subType: '2.25'})} label="Valor (2.25)" sub="Alta paridad o estados de forma excepcionales." />
                    </>
                  ) : (
                    <>
                      <OptionButton active={selections.subType === 'Segura'} onClick={() => setSelections({...selections, subType: 'Segura'})} label="Combinada Segura" sub="Mínimo riesgo, cuotas base agregadas." />
                      <OptionButton active={selections.subType === 'Media'} onClick={() => setSelections({...selections, subType: 'Media'})} label="Combinada Media" sub="Estrategia estándar de alto rendimiento." />
                      <OptionButton active={selections.subType === 'Soñadora'} onClick={() => setSelections({...selections, subType: 'Soñadora'})} label="Combinada Soñadora" sub="Máximo retorno con eventos de gran valor." />
                    </>
                  )}
                </div>

                <div className="flex gap-4 pt-4">
                  <button onClick={() => setStep('type')} className="flex-1 p-5 rounded-[2rem] border-2 border-zinc-200 dark:border-midnight-accent/40 font-bold text-sm flex items-center justify-center gap-2 dark:text-zinc-400">
                    <ChevronLeft size={18} /> Atrás
                  </button>
                  <button disabled={!selections.subType} onClick={() => setStep('dates')} className="flex-[2] p-5 bg-zinc-900 dark:bg-emerald-500 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all">
                    Continuar <ChevronRight size={18} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'dates' && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-6">
                  <StepHeader icon={<Calendar className="text-rose-500" />} title="Rango Temporal" subtitle="Selecciona el cuadrante de fechas para el análisis." />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.2em] ml-2">Apertura</label>
                      <input 
                        type="date"
                        value={selections.dateFrom}
                        onChange={(e) => setSelections({...selections, dateFrom: e.target.value})}
                        className="w-full p-5 rounded-3xl border-2 border-zinc-100 dark:border-midnight-accent/30 bg-white dark:bg-midnight-light/50 text-sm font-bold focus:border-emerald-500 transition-all outline-none dark:text-white"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.2em] ml-2">Cierre</label>
                      <input 
                        type="date"
                        value={selections.dateTo}
                        onChange={(e) => setSelections({...selections, dateTo: e.target.value})}
                        className="w-full p-5 rounded-3xl border-2 border-zinc-100 dark:border-midnight-accent/30 bg-white dark:bg-midnight-light/50 text-sm font-bold focus:border-emerald-500 transition-all outline-none dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 p-5 bg-midnight-accent/5 dark:bg-midnight-accent/20 rounded-[1.5rem] border border-zinc-200 dark:border-midnight-accent/30">
                    <Sparkles size={18} className="text-emerald-500 shrink-0" />
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">Nuestro motor procesará todos los eventos que finalicen antes del cierre seleccionado.</p>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button onClick={() => setStep('subtype')} className="flex-1 p-5 rounded-[2rem] border-2 border-zinc-200 dark:border-midnight-accent/40 font-bold text-sm flex items-center justify-center gap-2 dark:text-zinc-400">
                    <ChevronLeft size={18} /> Atrás
                  </button>
                  <button 
                    onClick={handleFinish}
                    className="flex-[2] p-6 bg-zinc-900 dark:bg-emerald-500 text-white rounded-[2rem] font-black text-base uppercase tracking-[0.1em] flex items-center justify-center gap-3 hover:opacity-95 transition-all shadow-2xl shadow-emerald-500/20"
                  >
                    Generar Estrategia <ChevronRight size={20} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'result' && (
              <motion.div 
                key="step5"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full space-y-6"
              >
                {loading ? (
                  <div className="flex flex-col items-center justify-center p-16 space-y-8 text-center bg-white dark:bg-midnight-light rounded-[3rem] shadow-2xl border border-zinc-100 dark:border-midnight-accent/20">
                    <div className="relative">
                      <div className="w-24 h-24 border-8 border-emerald-500/10 rounded-full" />
                      <div className="w-24 h-24 border-8 border-emerald-500 border-t-transparent rounded-full animate-spin absolute top-0" />
                      <Bot className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-500" size={32} />
                    </div>
                    <div>
                      <h4 className="font-black text-zinc-900 dark:text-zinc-100 uppercase tracking-[0.2em] text-xs">Cifrando Algoritmos Élite</h4>
                      <p className="text-[11px] text-zinc-400 mt-3 font-mono leading-relaxed px-4">FILTRANDO MERCADOS • {selections.type.toUpperCase()} • RIESGO {selections.subType.toUpperCase()}</p>
                    </div>
                  </div>
                ) : response ? (
                  <div className="space-y-8">
                    {/* Header Card */}
                    <div className="bg-zinc-900 dark:bg-midnight-light p-6 rounded-[2rem] text-white shadow-2xl relative overflow-hidden border border-white/5">
                      <div className="absolute top-0 right-0 p-6 opacity-10"><TrendingUp size={40} /></div>
                      <div className="relative">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="text-[9px] font-black uppercase tracking-[0.2em] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/10">Sistema Validado</div>
                          <div className="text-[9px] font-black uppercase tracking-[0.2em] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/10">Élite Pick</div>
                        </div>
                        <h2 className="text-2xl font-black tracking-tight mb-4 leading-tight">{response.title}</h2>
                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                          <div>
                            <div className="text-[8px] font-black opacity-40 uppercase mb-0.5 tracking-widest text-emerald-400">Cuota Final</div>
                            <div className="text-xl font-black font-mono">@{response.totalQuota.toFixed(2)}</div>
                          </div>
                          <div className="text-right">
                             <div className="text-[8px] font-black opacity-40 uppercase mb-0.5 tracking-widest text-blue-400">Confianza</div>
                             <div className="text-xl font-black font-mono">{Math.round(response.confidence * 100)}%</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-6 mt-4 border-t border-white/5">
                           <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
                              <div className="text-[7px] font-black opacity-40 uppercase mb-0.5 tracking-widest">Cobro Total</div>
                              <div className="text-xl font-black font-mono text-emerald-400">{response.totalPayout.toFixed(2)}€</div>
                           </div>
                           <div className="p-3 bg-white/5 rounded-2xl border border-white/5 text-right">
                              <div className="text-[7px] font-black opacity-40 uppercase mb-0.5 tracking-widest">Ganancia Neta</div>
                              <div className="text-xl font-black font-mono text-white">+{response.netProfit.toFixed(1)}€</div>
                           </div>
                        </div>
                      </div>
                    </div>

                    {/* Bet Slip - More Compact */}
                    <div className="bg-white dark:bg-midnight-light rounded-[2rem] border border-zinc-200 dark:border-midnight-accent/20 shadow-xl overflow-hidden">
                       <div className="divide-y divide-zinc-100 dark:divide-midnight-accent/20">
                         {response.selections.map((sel, idx) => (
                           <div key={idx} className="p-4 hover:bg-zinc-50 dark:hover:bg-midnight-accent/5 transition-colors group">
                              <div className="flex justify-between items-start mb-1">
                                <div className="flex-1 min-w-0 pr-4">
                                  <div className="text-[8px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-[0.15em] mb-0.5 flex items-center gap-1.5">
                                    <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                    {sel.market}
                                  </div>
                                  <div className="text-sm font-black text-zinc-900 dark:text-white truncate tracking-tight">{sel.teams}</div>
                                </div>
                                <div className="text-lg font-black font-mono text-zinc-900 dark:text-emerald-400">@{sel.quota.toFixed(2)}</div>
                              </div>
                              <div className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight italic line-clamp-1 opacity-70 group-hover:opacity-100 transition-opacity">
                                {sel.reason}
                              </div>
                           </div>
                         ))}
                       </div>
                    </div>

                    {/* Elite Justification - Compact */}
                    <div className="p-6 bg-emerald-500/5 dark:bg-midnight-accent/10 rounded-[1.8rem] border border-emerald-500/10 dark:border-midnight-accent/30 relative overflow-hidden">
                      <div className="relative">
                        <div className="flex items-center gap-2 mb-2 text-[9px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                          <Bot size={12} />
                          Análisis Táctico
                        </div>
                        <p className="text-xs italic leading-relaxed text-zinc-600 dark:text-zinc-300">"{response.eliteJustification}"</p>
                      </div>
                    </div>

                    <button 
                      onClick={reset}
                      className="w-full p-4 bg-zinc-900 dark:bg-midnight-accent text-white rounded-[1.5rem] font-bold text-[10px] uppercase tracking-[0.2em] hover:opacity-90 transition-all flex items-center justify-center gap-3 border border-zinc-800"
                    >
                      Reiniciar Análisis <RotateCcw size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="text-center p-12 bg-white dark:bg-midnight-light rounded-[3rem] border-2 border-dashed border-zinc-200 dark:border-midnight-accent/30">
                    <AlertCircle size={48} className="mx-auto text-zinc-200 mb-4" />
                    <p className="text-zinc-500 font-medium">No se pudo generar la estrategia. Selecciona otros parámetros.</p>
                    <button onClick={reset} className="mt-4 text-emerald-500 font-bold uppercase text-xs tracking-widest">Reintentar</button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const OptionButton = ({ active, onClick, label, sub }: { active: boolean, onClick: () => void, label: string, sub: string }) => (
  <button 
    onClick={onClick}
    className={`
      w-full p-6 rounded-[2rem] border-4 text-left transition-all duration-300 transform active:scale-[0.98]
      ${active 
        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 shadow-xl shadow-emerald-500/10' 
        : 'border-white dark:border-midnight-light bg-white dark:bg-midnight-light/30 hover:border-zinc-200 dark:hover:border-midnight-accent'}
    `}
  >
    <div className={`font-black text-base mb-1 ${active ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-900 dark:text-zinc-200'}`}>{label}</div>
    <div className="text-[10px] text-zinc-400 font-black tracking-widest uppercase opacity-70">{sub}</div>
  </button>
);

const StepHeader = ({ icon, title, subtitle }: { icon: React.ReactNode, title: string, subtitle: string }) => (
  <div className="mb-8 text-center sm:text-left">
    <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-900 rounded-2xl flex items-center justify-center mb-4 mx-auto sm:mx-0 shadow-inner">
      {icon}
    </div>
    <h2 className="text-xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight leading-none mb-2">{title}</h2>
    <p className="text-xs text-zinc-400 font-medium leading-relaxed">{subtitle}</p>
  </div>
);

// Borramos la versión duplicada de abajo

