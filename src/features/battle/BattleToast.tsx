import { AnimatePresence, motion } from 'motion/react'
import type { Toast } from './useBattle'

export function BattleToast({ toast }: { toast: Toast | null }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.main}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="absolute right-[22px] bottom-4 left-[22px] z-3 flex items-center justify-between gap-[10px] rounded-xl bg-[rgb(27_27_32/.62)] px-3.5 py-[9px] text-white shadow-toast backdrop-blur-[6px]"
        >
          <span className="text-base leading-[1.2] font-semibold">{toast.main}</span>
          <span className="flex-none font-mono text-[9px] leading-none font-semibold tracking-[.12em] opacity-70">
            {toast.sub}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
