import { motion } from 'motion/react'
import { cn } from 'cn'

export function Screen({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.2, 0.85, 0.2, 1] }}
      className={cn('flex min-h-0 flex-1 flex-col', className)}
    >
      {children}
    </motion.div>
  )
}
