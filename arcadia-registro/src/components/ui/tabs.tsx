import * as React from 'react'
import { cn } from '@/lib/utils'

interface TabsContextValue {
  value: string
  onValueChange: (value: string) => void
}

const TabsContext = React.createContext<TabsContextValue | undefined>(undefined)

function Tabs({ defaultValue, value, onValueChange, children }: { defaultValue?: string; value?: string; onValueChange?: (value: string) => void; children: React.ReactNode }) {
  const [currentValue, setCurrentValue] = React.useState(value ?? defaultValue ?? '')

  React.useEffect(() => {
    if (value !== undefined) {
      setCurrentValue(value)
    }
  }, [value])

  const handleValueChange = (next: string) => {
    setCurrentValue(next)
    onValueChange?.(next)
  }

  return <TabsContext.Provider value={{ value: currentValue, onValueChange: handleValueChange }}>{children}</TabsContext.Provider>
}

function TabsList({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('inline-flex rounded-xl bg-slate-100 p-1', className)} {...props}>
      {children}
    </div>
  )
}

function TabsTrigger({ value, children, className, ...props }: { value: string; children: React.ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const context = React.useContext(TabsContext)
  if (!context) return null

  const active = context.value === value

  return (
    <button
      type="button"
      className={cn(
        'rounded-lg px-4 py-2 text-sm font-medium transition',
        active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900',
        className
      )}
      onClick={() => context.onValueChange(value)}
      {...props}
    >
      {children}
    </button>
  )
}

function TabsContent({ value, children, className, ...props }: { value: string; children: React.ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  const context = React.useContext(TabsContext)
  if (!context || context.value !== value) return null

  return (
    <div className={cn('mt-4', className)} {...props}>
      {children}
    </div>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
