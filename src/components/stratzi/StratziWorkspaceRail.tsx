import { motion, AnimatePresence } from 'framer-motion';

export interface WorkspaceChapter {
  id: string;
  num: string;
  label: string;
  shortLabel: string;
}

interface Props {
  visible: boolean;
  chapters: WorkspaceChapter[];
  activeId: string | null;
  sectionProgress: number; // 0..1 within current active chapter
  onJump: (id: string) => void;
}

/**
 * Floating bottom chapter rail matching the Stratzi.ai 01–06 story rail,
 * smoothly appearing once the user transitions past page 06 into 07–11.
 */
export default function StratziWorkspaceRail({
  visible,
  chapters,
  activeId,
  sectionProgress,
  onJump,
}: Props) {
  const activeIdx = chapters.findIndex((c) => c.id === activeId);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 56, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 56, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#222222] bg-[#0a0a0ae6] backdrop-blur-md"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-2.5 min-h-13 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            {chapters.map((ch, idx) => {
              const isActive = ch.id === activeId;
              const isPast = activeIdx > -1 && idx < activeIdx;
              const fillWidth = isPast
                ? '100%'
                : isActive
                ? `${Math.min(100, Math.max(0, sectionProgress * 100))}%`
                : '0%';

              return (
                <div key={ch.id} className="flex items-center flex-1 min-w-fit">
                  <button
                    onClick={() => onJump(ch.id)}
                    className="flex items-center gap-2 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer group"
                  >
                    <span
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        isActive
                          ? 'bg-[#189f95] shadow-[0_0_0_4px_rgba(24,159,149,0.28)]'
                          : isPast
                          ? 'bg-[#189f95]/70'
                          : 'bg-[#2e2e2e] group-hover:bg-[#6e6e6e]'
                      }`}
                    />
                    <span className="text-[#189f95]/85 font-mono-num hidden sm:inline">
                      {ch.num}
                    </span>
                    <span
                      className={`transition-colors ${
                        isActive
                          ? 'text-white'
                          : 'text-[#6e6e6e] group-hover:text-[#c7c7c7]'
                      }`}
                    >
                      <span className="hidden md:inline">{ch.label}</span>
                      <span className="md:hidden">{ch.shortLabel}</span>
                    </span>
                  </button>

                  {idx < chapters.length - 1 && (
                    <div className="hidden md:block flex-1 mx-4 h-px bg-[#222222] relative overflow-hidden">
                      <div
                        className="h-full bg-[#189f95] transition-[width] duration-150 ease-out"
                        style={{ width: fillWidth }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
