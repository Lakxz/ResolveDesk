import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'

export default function AnimatedSelect({ value, options, onChange, label }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const reduceMotion = useReducedMotion()
  useEffect(() => {
    function closeOutside(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])
  return (
    <div ref={containerRef} className="relative">
      <button type="button" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((state) => !state)} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false) }} className={`flex h-9 min-w-[128px] items-center justify-between gap-3 rounded-lg border bg-white px-3 text-xs transition focus:outline-none focus:ring-2 focus:ring-blue-100 ${open ? 'border-accent text-slate-800' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}><span className="truncate">{value}</span><ChevronDown size={13} className={`shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} /></button>
      <AnimatePresence>
        {open && <motion.div role="listbox" aria-label={label} initial={reduceMotion ? false : { opacity: 0, y: -4, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduceMotion ? undefined : { opacity: 0, y: -3, scale: 0.99 }} transition={{ duration: reduceMotion ? 0 : 0.16 }} className="absolute left-0 top-[calc(100%+6px)] z-30 min-w-full overflow-hidden rounded-lg border border-slate-200 bg-white p-1 shadow-xl">
          {options.map((option) => <button key={option} role="option" aria-selected={value === option} type="button" onClick={() => { onChange(option); setOpen(false) }} className={`flex w-full items-center justify-between gap-5 rounded-md px-2.5 py-2 text-left text-xs transition ${value === option ? 'bg-blue-50 font-semibold text-accent' : 'text-slate-600 hover:bg-slate-50'}`}><span className="whitespace-nowrap">{option}</span>{value === option && <Check size={13} />}</button>)}
        </motion.div>}
      </AnimatePresence>
    </div>
  )
}
