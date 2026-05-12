import React from "react";
import { Match } from "../types";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronRight } from "lucide-react";
import { motion } from "motion/react";

interface MatchCardProps {
  key?: React.Key;
  match: Match;
  onClick: (match: Match) => void;
  isSelected: boolean;
}

export const MatchCard = ({ match, onClick, isSelected }: MatchCardProps) => {
  const date = new Date(match.utcDate);
  
  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onClick(match)}
      className={`
        flex items-center justify-between p-4 mb-2 cursor-pointer
        border-b border-zinc-200 dark:border-zinc-800/30 transition-all duration-300
        ${isSelected ? "bg-zinc-100 dark:bg-midnight border-l-4 border-l-zinc-900 dark:border-l-rose-500 shadow-sm" : "bg-white dark:bg-midnight-light hover:bg-zinc-50 dark:hover:bg-zinc-800/20"}
      `}
    >
      <div className="flex-1 flex flex-col justify-center text-zinc-900 dark:text-zinc-100">
        <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-1">
          {format(date, "EEE, d 'de' MMM • HH:mm", { locale: es })}
        </span>
        <div className="flex items-center gap-4">
          <div className="flex-1 text-right font-medium truncate">
            {match.homeTeam?.shortName || "TBD"}
          </div>
          <div className="w-8 h-8 flex items-center justify-center">
             <img 
               src={match.homeTeam?.crest || null} 
               alt={match.homeTeam?.name || "TBD"} 
               className="max-w-full max-h-full object-contain"
               referrerPolicy="no-referrer"
             />
          </div>
          <div className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400">
            VS
          </div>
          <div className="w-8 h-8 flex items-center justify-center">
             <img 
               src={match.awayTeam?.crest || null} 
               alt={match.awayTeam?.name || "TBD"} 
               className="max-w-full max-h-full object-contain"
               referrerPolicy="no-referrer"
             />
          </div>
          <div className="flex-1 text-left font-medium truncate">
            {match.awayTeam?.shortName || "TBD"}
          </div>
        </div>
      </div>
      
      <div className="ml-4 text-zinc-300">
        <ChevronRight size={16} />
      </div>
    </motion.div>
  );
};
