import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { CopyButton } from '@/components/common/CopyButton'
import cronstrue from 'cronstrue'

const EXAMPLES = [
  { label: 'Every minute', cron: '* * * * *' },
  { label: 'Every hour', cron: '0 * * * *' },
  { label: 'Daily at midnight', cron: '0 0 * * *' },
  { label: 'Every Monday 9am', cron: '0 9 * * 1' },
  { label: 'First of month', cron: '0 0 1 * *' },
  { label: 'Every 15 minutes', cron: '*/15 * * * *' },
]

export default function CronParser() {
  const [cron, setCron] = useState('0 9 * * 1')
  const [description, setDescription] = useState(() => {
    try { return cronstrue.toString('0 9 * * 1') } catch { return '' }
  })
  const [error, setError] = useState('')

  function parse(value: string) {
    setCron(value)
    try {
      setDescription(cronstrue.toString(value))
      setError('')
    } catch {
      setDescription('')
      setError('Invalid cron expression')
    }
  }

  return (
    <ToolLayout
      toolId="cron-parser"
      name="Cron Expression Parser"
      description="Convert cron expressions to human-readable descriptions instantly."
      category="developer"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Cron expression</label>
          <Input
            value={cron}
            onChange={e => parse(e.target.value)}
            placeholder="* * * * *"
            className="font-mono"
          />
          <p className="text-xs text-muted-foreground">Format: minute hour day-of-month month day-of-week</p>
        </div>

        {description && (
          <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-4 py-3">
            <p className="text-sm font-medium">{description}</p>
            <CopyButton text={description} />
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="space-y-2">
          <p className="text-sm font-medium">Examples</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {EXAMPLES.map(ex => (
              <button
                key={ex.cron}
                onClick={() => parse(ex.cron)}
                className="rounded-lg border bg-card px-3 py-2 text-left hover:border-primary/50 transition-colors"
              >
                <p className="text-xs font-mono text-primary">{ex.cron}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{ex.label}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </ToolLayout>
  )
}
