import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'

function ipToInt(ip: string): number {
  return ip.split('.').reduce((acc, o) => (acc << 8) + parseInt(o), 0) >>> 0
}

function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.')
}

function calcSubnet(cidr: string) {
  const [ipPart, prefixPart] = cidr.split('/')
  const prefix = parseInt(prefixPart)
  if (isNaN(prefix) || prefix < 0 || prefix > 32) return null
  const parts = ipPart.split('.').map(Number)
  if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) return null

  const ipInt = ipToInt(ipPart)
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  const network = (ipInt & mask) >>> 0
  const broadcast = (network | (~mask >>> 0)) >>> 0
  const firstHost = prefix < 31 ? network + 1 : network
  const lastHost = prefix < 31 ? broadcast - 1 : broadcast
  const totalHosts = prefix >= 31 ? Math.pow(2, 32 - prefix) : Math.pow(2, 32 - prefix) - 2

  return {
    ip: ipPart,
    prefix,
    networkAddress: intToIp(network),
    broadcastAddress: intToIp(broadcast),
    subnetMask: intToIp(mask),
    wildcardMask: intToIp(~mask >>> 0),
    firstHost: intToIp(firstHost),
    lastHost: intToIp(lastHost),
    totalHosts: Math.max(0, totalHosts),
    ipClass: prefix <= 8 ? 'A' : prefix <= 16 ? 'B' : prefix <= 24 ? 'C' : 'D/E',
    ipBinary: ipPart.split('.').map(o => parseInt(o).toString(2).padStart(8, '0')).join('.'),
    maskBinary: intToIp(mask).split('.').map(o => parseInt(o).toString(2).padStart(8, '0')).join('.'),
  }
}

const PRESETS = ['192.168.1.0/24', '10.0.0.0/8', '172.16.0.0/12', '192.168.0.1/30', '10.10.10.0/28']

export default function SubnetCalculator() {
  const [input, setInput] = useState('192.168.1.0/24')

  const result = useMemo(() => {
    try { return calcSubnet(input.trim()) } catch { return null }
  }, [input])

  return (
    <ToolLayout toolId="subnet-calculator" name="IP Subnet Calculator" description="Calculate network address, broadcast, host range, subnet mask and more from CIDR notation." category="network">
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">CIDR notation</label>
            <input value={input} onChange={e => setInput(e.target.value)}
              placeholder="192.168.1.0/24"
              className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map(p => (
              <button key={p} onClick={() => setInput(p)}
                className="px-2.5 py-1 rounded-lg border text-xs font-mono hover:border-primary/50 hover:bg-muted/50 transition-colors">
                {p}
              </button>
            ))}
          </div>
        </div>

        {result ? (
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                ['Network Address', result.networkAddress],
                ['Broadcast Address', result.broadcastAddress],
                ['Subnet Mask', result.subnetMask],
                ['Wildcard Mask', result.wildcardMask],
                ['First Host', result.firstHost],
                ['Last Host', result.lastHost],
                ['Total Hosts', result.totalHosts.toLocaleString()],
                ['IP Class', `Class ${result.ipClass}`],
                ['CIDR', `/${result.prefix}`],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-mono font-medium">{value}</span>
                    <CopyButton text={String(value)} />
                  </div>
                </div>
              ))}
            </div>
            <div className="rounded-lg bg-muted/40 px-3 py-2 space-y-1">
              <p className="text-xs text-muted-foreground">IP Binary</p>
              <p className="text-xs font-mono break-all">{result.ipBinary}</p>
              <p className="text-xs text-muted-foreground mt-1">Mask Binary</p>
              <p className="text-xs font-mono break-all">{result.maskBinary}</p>
            </div>
          </div>
        ) : input.trim() && (
          <p className="text-sm text-destructive">Invalid CIDR notation. Use format: 192.168.1.0/24</p>
        )}
      </div>
    </ToolLayout>
  )
}
