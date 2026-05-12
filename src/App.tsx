import { useState, useEffect, useMemo, useRef } from "react";
import { Match, Standing, League } from "./types";
import { fetchMatches, fetchStandings } from "./services/api";
import { MatchCard } from "./components/MatchCard";
import { AnalysisPanel } from "./components/AnalysisPanel";
import { AIAsistente } from "./components/AIAsistente";
import { Search, Filter, Globe, RotateCw, AlertCircle, Sun, Moon, Bot, ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [matches, setMatches] = useState<{ 
    premierLeague: Match[]; 
    laLiga: Match[]; 
    bundesliga: Match[]; 
    serieA: Match[];
    ligue1: Match[];
    worldCup: Match[] 
  }>({ 
    premierLeague: [], 
    laLiga: [],
    bundesliga: [],
    serieA: [],
    ligue1: [],
    worldCup: []
  });
  const [standings, setStandings] = useState<{ [key: string]: Standing[] }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [activeLeague, setActiveLeague] = useState<League>(League.PREMIER_LEAGUE);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDown, setIsDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDown(true);
    if (!scrollRef.current) return;
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeftState(scrollRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDown(false);
  };

  const handleMouseUp = () => {
    setIsDown(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDown || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2; 
    scrollRef.current.scrollLeft = scrollLeftState - walk;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDown(true);
    if (!scrollRef.current) return;
    setStartX(e.touches[0].pageX - scrollRef.current.offsetLeft);
    setScrollLeftState(scrollRef.current.scrollLeft);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDown || !scrollRef.current) return;
    const x = e.touches[0].pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    scrollRef.current.scrollLeft = scrollLeftState - walk;
  };

  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
             (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const matchData = await fetchMatches();
      setMatches(matchData);
      
      const [plResult, pdResult, blResult, saResult, flResult, wcResult] = await Promise.allSettled([
        fetchStandings(League.PREMIER_LEAGUE),
        fetchStandings(League.LA_LIGA),
        fetchStandings(League.BUNDESLIGA),
        fetchStandings(League.SERIE_A),
        fetchStandings(League.LIGUE_1),
        fetchStandings(League.WORLD_CUP)
      ]);
      
      setStandings({
        [League.PREMIER_LEAGUE]: plResult.status === 'fulfilled' ? plResult.value : [],
        [League.LA_LIGA]: pdResult.status === 'fulfilled' ? pdResult.value : [],
        [League.BUNDESLIGA]: blResult.status === 'fulfilled' ? blResult.value : [],
        [League.SERIE_A]: saResult.status === 'fulfilled' ? saResult.value : [],
        [League.LIGUE_1]: flResult.status === 'fulfilled' ? flResult.value : [],
        [League.WORLD_CUP]: wcResult.status === 'fulfilled' ? wcResult.value : []
      });
    } catch (err: any) {
      console.error(err);
      setError("Los datos en vivo no están disponibles en este momento.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredMatches = useMemo(() => {
    let list: Match[] = [];
    if (activeLeague === League.PREMIER_LEAGUE) list = matches.premierLeague;
    else if (activeLeague === League.LA_LIGA) list = matches.laLiga;
    else if (activeLeague === League.BUNDESLIGA) list = matches.bundesliga;
    else if (activeLeague === League.SERIE_A) list = matches.serieA;
    else if (activeLeague === League.LIGUE_1) list = matches.ligue1;
    else if (activeLeague === League.WORLD_CUP) list = matches.worldCup;

    return list.filter(m => 
      (m.homeTeam?.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (m.awayTeam?.name?.toLowerCase() || "").includes(searchQuery.toLowerCase())
    );
  }, [matches, activeLeague, searchQuery]);

  const currentHomeStanding = useMemo(() => {
    if (!selectedMatch) return undefined;
    return standings[selectedMatch.competition.code]?.find(s => s.team.id === selectedMatch.homeTeam?.id);
  }, [selectedMatch, standings]);

  const currentAwayStanding = useMemo(() => {
    if (!selectedMatch) return undefined;
    return standings[selectedMatch.competition.code]?.find(s => s.team.id === selectedMatch.awayTeam?.id);
  }, [selectedMatch, standings]);

  return (
    <div className={`relative flex flex-col lg:flex-row h-screen bg-[#F8F8F8] dark:bg-midnight text-zinc-900 dark:text-zinc-100 font-sans selection:bg-zinc-900 selection:text-white transition-colors duration-500 overflow-hidden`}>
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-40 dark:opacity-20">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute top-1/2 -right-24 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full" />
      </div>

      {/* Sidebar: Match List */}
      <div className={`
        relative w-full lg:w-[480px] flex flex-col bg-white/80 dark:bg-midnight-light/80 backdrop-blur-xl border-r border-zinc-200 dark:border-midnight-accent/20 shrink-0 shadow-2xl z-20 transition-all duration-300
        ${selectedMatch ? 'hidden lg:flex' : 'flex h-full'}
      `}>
        {/* Header */}
        <div className="p-6 lg:p-8 border-b border-zinc-100 dark:border-midnight-accent/30">
          <div className="flex justify-between items-center mb-8">
            <div className="flex flex-col">
              <h1 className="text-2xl font-black tracking-tighter flex items-center gap-2 leading-none uppercase italic">
                <Globe className="text-emerald-500" size={24} />
                Analista<span className="text-zinc-400 dark:text-zinc-600">Élite</span>
              </h1>
              <span className="text-[10px] font-mono tracking-[0.4em] text-zinc-400 uppercase mt-2">Intelligence Engine v3</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-500 dark:text-zinc-400"
                title={darkMode ? "Modo Claro" : "Modo Oscuro"}
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button 
                onClick={loadData}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-500 dark:text-zinc-400"
              >
                <RotateCw size={18} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
          </div>

          {/* League Tabs - Horizontal Scrollable */}
          <div className="relative">
            <div 
              ref={scrollRef}
              onMouseDown={handleMouseDown}
              onMouseLeave={handleMouseLeave}
              onMouseUp={handleMouseUp}
              onMouseMove={handleMouseMove}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleMouseUp}
              className={`flex bg-zinc-100/50 dark:bg-zinc-800/50 p-1.5 rounded-xl mb-6 gap-2 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory border border-zinc-200 dark:border-zinc-700/50 shadow-inner ${isDown ? 'cursor-grabbing select-none' : 'cursor-grab'}`}
            >
              <LeagueTab 
                active={activeLeague === League.ASSISTANT} 
                onClick={() => setActiveLeague(League.ASSISTANT)}
                label="AI Asistente"
                icon="🤖"
                isPremium
              />
              <LeagueTab 
                active={activeLeague === League.PREMIER_LEAGUE} 
                onClick={() => setActiveLeague(League.PREMIER_LEAGUE)}
                label="Premier League"
                icon="🇬🇧"
              />
              <LeagueTab 
                active={activeLeague === League.LA_LIGA} 
                onClick={() => setActiveLeague(League.LA_LIGA)}
                label="La Liga"
                icon="🇪🇸"
              />
              <LeagueTab 
                active={activeLeague === League.BUNDESLIGA} 
                onClick={() => setActiveLeague(League.BUNDESLIGA)}
                label="Bundesliga"
                icon="🇩🇪"
              />
              <LeagueTab 
                active={activeLeague === League.SERIE_A} 
                onClick={() => setActiveLeague(League.SERIE_A)}
                label="Serie A"
                icon="🇮🇹"
              />
              <LeagueTab 
                active={activeLeague === League.LIGUE_1} 
                onClick={() => setActiveLeague(League.LIGUE_1)}
                label="Ligue 1"
                icon="🇫🇷"
              />
              <LeagueTab 
                active={activeLeague === League.WORLD_CUP} 
                onClick={() => setActiveLeague(League.WORLD_CUP)}
                label="Mundial"
                icon="🌎"
              />
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" size={16} />
            <input 
              type="text" 
              placeholder="Buscar por equipo..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-600 transition-all font-medium text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-zinc-50/30 dark:bg-zinc-900/10">
          <AnimatePresence mode="wait">
            {activeLeague === League.ASSISTANT ? (
              <motion.div
                key="assistant"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="h-full"
              >
                <AIAsistente matches={matches} />
              </motion.div>
            ) : loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-10 flex flex-col items-center justify-center space-y-4"
              >
                <div className="w-12 h-0.5 bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div className="w-full h-full bg-zinc-900 dark:bg-zinc-100 animate-[loading_1.5s_ease-in-out_infinite]" />
                </div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 dark:text-zinc-500">Sincronizando Datos</span>
              </motion.div>
            ) : error ? (
              <motion.div 
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-10 text-center"
              >
                <AlertCircle className="mx-auto text-zinc-300 dark:text-zinc-700 mb-4" size={32} />
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-4">{error}</p>
                <button 
                  onClick={loadData}
                  className="px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold rounded-lg uppercase tracking-widest"
                >
                  Reintentar
                </button>
              </motion.div>
            ) : filteredMatches.length > 0 ? (
              <motion.div 
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="divide-y divide-zinc-100 dark:divide-zinc-800"
              >
                {filteredMatches.map(match => (
                  <MatchCard 
                    key={match.id} 
                    match={match} 
                    onClick={setSelectedMatch}
                    isSelected={selectedMatch?.id === match.id}
                  />
                ))}
              </motion.div>
            ) : (
              <div className="p-10 text-center text-zinc-400 text-sm">
                No hay partidos próximos que coincidan con tu búsqueda.
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main Content: Analysis */}
      <div className={`
        flex-1 min-w-0 h-full relative
        ${!selectedMatch ? 'hidden lg:block' : 'block'}
      `}>
        {selectedMatch && (
          <div className="lg:hidden absolute top-4 right-4 z-50 flex gap-2">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 bg-white/90 dark:bg-zinc-800/90 rounded-full shadow-lg border border-zinc-200 dark:border-zinc-700 backdrop-blur-sm text-zinc-500 dark:text-zinc-400"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={() => setSelectedMatch(null)}
              className="p-2.5 bg-white/90 dark:bg-zinc-800/90 rounded-full shadow-lg border border-zinc-200 dark:border-zinc-700 backdrop-blur-sm"
            >
              <ChevronLeft size={24} className="text-zinc-900 dark:text-zinc-100" />
            </button>
          </div>
        )}
        <AnalysisPanel 
          match={selectedMatch} 
          homeStanding={currentHomeStanding} 
          awayStanding={currentAwayStanding}
        />
      </div>


      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}} />
    </div>
  );
}

const LeagueTab = ({ active, onClick, label, icon, isPremium }: { active: boolean, onClick: () => void, label: string, icon: string, isPremium?: boolean }) => (
  <button 
    onClick={onClick}
    className={`
      shrink-0 px-5 py-2.5 flex items-center justify-center gap-2 text-xs font-bold transition-all rounded-xl snap-center border border-transparent
      ${active 
        ? (isPremium ? "bg-emerald-500 text-white shadow-lg scale-105" : "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-md border-zinc-200/50 dark:border-zinc-600/50 scale-105") 
        : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50"}
    `}
  >
    <span className="text-base">{icon}</span>
    <span className="whitespace-nowrap">{label}</span>
  </button>
);
