import * as React from 'react'
import { cn } from '@/lib/utils'

interface SelectContextValue {
  value: string
  onValueChange: (value: string) => void
  open: boolean
  setOpen: (open: boolean) => void
}

const SelectContext = React.createContext<SelectContextValue | undefined>(undefined)

function Select({ value, onValueChange, children }: { value: string; onValueChange: (value: string) => void; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)

  return (
    <SelectContext.Provider value={{ value, onValueChange, open, setOpen }}>
      <div className="relative inline-block w-full">{children}</div>
    </SelectContext.Provider>
  )
}

function SelectTrigger({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const context = React.useContext(SelectContext)
  if (!context) return null

  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition hover:border-blue-500 cursor-pointer',
        className
      )}
      onClick={() => context.setOpen(!context.open)}
      {...props}
    >
      {children}
    </div>
  )
}

function SelectValue({ placeholder = 'Seleziona...', className, ...props }: { placeholder?: string; className?: string } & React.HTMLAttributes<HTMLSpanElement>) {
  const context = React.useContext(SelectContext)
  if (!context) return null

  return (
    <span className={cn('text-sm text-slate-900', className)} {...props}>
      {context.value || placeholder}
    </span>
  )
}

function SelectContent({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const context = React.useContext(SelectContext)
  if (!context || !context.open) return null

  return (
    <div className={cn('absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg', className)} {...props}>
      {children}
    </div>
  )
}

function SelectItem({ value, children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }) {
  const context = React.useContext(SelectContext)
  if (!context) return null

  return (
    <button
      type="button"
      className={cn('flex w-full items-center px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100', className)}
      onClick={() => {
        context.onValueChange(value)
        context.setOpen(false)
      }}
      {...props}
    >
      {children}
    </button>
  )
}

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem }
