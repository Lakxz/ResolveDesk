import { useEffect, useState } from 'react'
import { animate, motion, useReducedMotion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

export default function StatCard({ title, value, change, note, icon: Icon, tone = 'blue', index = 0 }) {
  const tones = { blue: 'bg-blue-50 text-blue-600', amber: 'bg-amber-50 text-amber-600', violet: 'bg-violet-50 text-violet-600', green: 'bg-emerald-50 text-emerald-600' }
  const reduceMotion = useReducedMotion()
  const numericValue = Number(String(value).replace(/,/g, ''))
  const [count, setCount] = useState(reduceMotion || Number.isNaN(numericValue) ? value : 0)
  useEffect(() => {
    if (reduceMotion || Number.isNaN(numericValue)) {
      setCount(value)
      return undefined
    }
    const controls = animate(0, numericValue, { duration: 0.8, delay: index * 0.07, onUpdate: (current) => setCount(Math.round(current)) })
    return () => controls.stop()
  }, [index, numericValue, reduceMotion, value])
  return <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.32, delay: reduceMotion ? 0 : index * 0.07 }} whileHover={reduceMotion ? undefined : { y: -3 }} className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card transition-shadow duration-200 hover:shadow-md sm:p-5.5">
    <div className="flex items-start justify-between"><p className="text-[13px] font-medium text-slate-500">{title}</p><span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone]}`}><Icon size={18} /></span></div>
    <div className="mt-4 flex items-end justify-between"><div><p className="text-[28px] font-bold tracking-[-0.04em] text-slate-900">{typeof count === 'number' ? count.toLocaleString() : count}</p><p className="mt-1 text-[11px] text-slate-400">{note}</p></div>
      {change && <span className={`mb-1 flex items-center gap-0.5 rounded-md px-1.5 py-1 text-[10px] font-semibold ${change.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{change.startsWith('+') ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{change.replace('+', '')}</span>}
    </div>
  </motion.div>
}
