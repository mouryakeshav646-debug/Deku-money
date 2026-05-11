import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Gift, Timer, Zap, Trophy, Coins } from 'lucide-react';

interface Task {
  completed: boolean;
  claimed: boolean;
  reward: number;
  progress?: number;
  goal?: number;
}

interface DailyTasksProps {
  user: any;
  onClaim: (taskId: string) => void;
}

export default function DailyTasks({ user, onClaim }: DailyTasksProps) {
  if (!user || !user.tasks) return null;

  const taskList = [
    {
      id: 'dailyLogin',
      title: 'Daily Login',
      description: 'Log in to your account today',
      icon: <Timer size={18} />,
      data: user.tasks.dailyLogin
    },
    {
      id: 'place10Bets',
      title: 'Active Player',
      description: 'Place 10 bets in any games',
      icon: <Zap size={18} />,
      data: user.tasks.place10Bets
    },
    {
      id: 'winStreak3',
      title: 'Winning Streak',
      description: 'Win 3 times in a row',
      icon: <Trophy size={18} />,
      data: user.tasks.winStreak3
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Gift size={16} className="text-gold" />
          Daily Missions
        </h3>
        <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Resets in 12h</span>
      </div>

      <div className="grid gap-3">
        {taskList.map((task) => {
          const isCompleted = task.id === 'dailyLogin' ? task.data.completed : task.data.progress >= task.data.goal;
          const isClaimed = task.data.claimed;

          return (
            <motion.div
              key={task.id}
              whileHover={{ scale: 1.01 }}
              className={`p-4 rounded-3xl border transition-all ${
                isClaimed 
                ? 'bg-white/5 border-white/5 opacity-60' 
                : 'bg-white/[0.03] border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                    isCompleted ? 'bg-gold/20 text-gold' : 'bg-white/5 text-muted'
                  }`}>
                    {task.icon}
                  </div>
                  <div>
                    <h4 className="text-[11px] font-black text-white uppercase tracking-tight">{task.title}</h4>
                    <p className="text-[9px] text-muted font-medium">{task.description}</p>
                    
                    {task.data.goal && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden w-24">
                          <motion.div 
                             initial={{ width: 0 }}
                             animate={{ width: `${(task.data.progress / task.data.goal) * 100}%` }}
                             className="h-full bg-gold"
                          />
                        </div>
                        <span className="text-[8px] font-black text-gold">
                          {task.data.progress}/{task.data.goal}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-1 text-gold font-black text-xs">
                    <Coins size={12} />
                    ₹{task.data.reward}
                  </div>
                  
                  {isClaimed ? (
                    <div className="flex items-center gap-1 text-[8px] font-black text-neon-green uppercase tracking-widest">
                      <CheckCircle2 size={10} />
                      Claimed
                    </div>
                  ) : (
                    <button
                      disabled={!isCompleted}
                      onClick={() => onClaim(task.id)}
                      className={`px-4 py-1.5 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${
                        isCompleted 
                        ? 'bg-gold text-black shadow-lg shadow-gold/20' 
                        : 'bg-white/5 text-muted/50 cursor-not-allowed border border-white/5'
                      }`}
                    >
                      {isCompleted ? 'Claim Bonus' : 'In Progress'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
