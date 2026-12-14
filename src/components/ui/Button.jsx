import { Link } from 'react-router-dom'

const styles = {
  primary: 'bg-accent text-white shadow-sm hover:bg-blue-700',
  secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
  subtle: 'text-slate-600 hover:bg-slate-100',
}

export default function Button({ children, to, onClick, variant = 'primary', className = '', type = 'button', disabled }) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${styles[variant]} ${className}`
  if (to) return <Link to={to} className={classes}>{children}</Link>
  return <button type={type} onClick={onClick} disabled={disabled} className={classes}>{children}</button>
}
