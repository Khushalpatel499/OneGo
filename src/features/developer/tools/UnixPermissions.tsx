import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'

const GROUPS = ['Owner', 'Group', 'Others'] as const
const PERMS = ['Read', 'Write', 'Execute'] as const
const BITS = [4, 2, 1] as const

export default function UnixPermissions() {
  const [perms, setPerms] = useState<boolean[][]>([
    [true, true, false],
    [true, false, false],
    [true, false, false],
  ])
  const [octalInput, setOctalInput] = useState('')

  const octal = useMemo(() =>
    perms.map(g => g.reduce((acc, v, i) => acc + (v ? BITS[i] : 0), 0)).join(''),
    [perms])

  const symbolic = useMemo(() => {
    const s = perms.map(g => [
      g[0] ? 'r' : '-', g[1] ? 'w' : '-', g[2] ? 'x' : '-'
    ].join('')).join('')
    return `-${s}`
  }, [perms])

  function toggle(g: number, p: number) {
    setPerms(prev => prev.map((row, gi) => gi !== g ? row : row.map((v, pi) => pi !== p ? v : !v)))
  }

  function applyOctal(val: string) {
    setOctalInput(val)
    if (!/^[0-7]{3}$/.test(val)) return
    setPerms(val.split('').map(d => {
      const n = parseInt(d)
      return [!!(n & 4), !!(n & 2), !!(n & 1)]
    }))
  }

  return (
    <ToolLayout toolId="unix-permissions" name="Unix Permission Calculator" description="Calculate chmod octal values and symbolic notation for Unix file permissions." category="developer">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-4">
          {/* Checkbox grid */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left py-2 pr-4 font-medium text-muted-foreground w-24"></th>
                  {PERMS.map(p => <th key={p} className="text-center py-2 px-3 font-medium">{p}</th>)}
                  <th className="text-center py-2 px-3 font-medium text-muted-foreground">Octal</th>
                </tr>
              </thead>
              <tbody>
                {GROUPS.map((g, gi) => (
                  <tr key={g} className="border-t">
                    <td className="py-3 pr-4 font-medium">{g}</td>
                    {PERMS.map((_, pi) => (
                      <td key={pi} className="text-center py-3 px-3">
                        <input type="checkbox" checked={perms[gi][pi]} onChange={() => toggle(gi, pi)}
                          className="h-4 w-4 accent-primary cursor-pointer" />
                      </td>
                    ))}
                    <td className="text-center py-3 px-3 font-mono font-bold text-primary">
                      {perms[gi].reduce((acc, v, i) => acc + (v ? BITS[i] : 0), 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Octal input */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Or enter octal directly</label>
            <input value={octalInput} onChange={e => applyOctal(e.target.value)} maxLength={3}
              placeholder="e.g. 755"
              className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">chmod command</span>
            <CopyButton text={`chmod ${octal} filename`} />
          </div>
          <p className="font-mono text-lg font-bold">chmod {octal} filename</p>
          <div className="flex items-center justify-between pt-2 border-t">
            <span className="text-xs font-medium text-muted-foreground">Symbolic notation</span>
            <CopyButton text={symbolic} />
          </div>
          <p className="font-mono text-lg font-bold">{symbolic}</p>
        </div>

        {/* Quick presets */}
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Common presets</p>
          <div className="flex flex-wrap gap-2">
            {[['755', 'rwxr-xr-x'], ['644', 'rw-r--r--'], ['777', 'rwxrwxrwx'], ['600', 'rw-------'], ['400', 'r--------']].map(([oct, sym]) => (
              <button key={oct} onClick={() => applyOctal(oct)}
                className="px-3 py-1.5 rounded-lg border text-sm font-mono hover:border-primary/50 hover:bg-muted/50 transition-colors">
                {oct} <span className="text-muted-foreground">({sym})</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </ToolLayout>
  )
}
