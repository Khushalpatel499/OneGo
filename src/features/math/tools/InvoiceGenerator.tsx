import { useState, useRef } from 'react'
import { Plus, Trash2, Download } from 'lucide-react'

interface LineItem { id: number; desc: string; qty: string; rate: string }

let _id = 1

function newItem(): LineItem { return { id: _id++, desc: '', qty: '1', rate: '' } }

export default function InvoiceGenerator() {
  const [from, setFrom] = useState({ name: '', email: '', address: '' })
  const [to, setTo] = useState({ name: '', email: '', address: '' })
  const [invoiceNo, setInvoiceNo] = useState('INV-001')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [due, setDue] = useState('')
  const [items, setItems] = useState<LineItem[]>([newItem()])
  const [taxPct, setTaxPct] = useState('0')
  const [discountPct, setDiscountPct] = useState('0')
  const [notes, setNotes] = useState('')
  const [currency, setCurrency] = useState('₹')
  const printRef = useRef<HTMLDivElement>(null)

  const subtotal = items.reduce((s, i) => s + (parseFloat(i.qty) || 0) * (parseFloat(i.rate) || 0), 0)
  const discount = subtotal * (parseFloat(discountPct) || 0) / 100
  const taxable = subtotal - discount
  const tax = taxable * (parseFloat(taxPct) || 0) / 100
  const total = taxable + tax

  function updateItem(id: number, field: keyof LineItem, val: string) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: val } : i))
  }

  function download() {
    const el = printRef.current
    if (!el) return
    const win = window.open('', '_blank')!
    win.document.write(`<!DOCTYPE html><html><head><title>${invoiceNo}</title><style>
      *{box-sizing:border-box;margin:0;padding:0}body{font-family:system-ui,sans-serif;font-size:13px;color:#111;padding:32px}
      .header{display:flex;justify-content:space-between;margin-bottom:32px}
      .logo{font-size:22px;font-weight:800;color:#6d28d9}
      .meta{text-align:right;color:#555;font-size:12px;line-height:1.8}
      .parties{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:28px}
      .party h3{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#888;margin-bottom:6px}
      .party p{line-height:1.7;color:#333}
      table{width:100%;border-collapse:collapse;margin-bottom:20px}
      th{background:#f5f3ff;padding:8px 10px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#6d28d9;border-bottom:2px solid #ede9fe}
      td{padding:8px 10px;border-bottom:1px solid #f3f4f6;color:#333}
      .totals{margin-left:auto;width:260px}
      .totals tr td{padding:5px 10px}
      .totals tr:last-child td{font-weight:700;font-size:15px;color:#6d28d9;border-top:2px solid #ede9fe;padding-top:8px}
      .notes{margin-top:24px;padding:14px;background:#fafafa;border-radius:8px;font-size:12px;color:#555;border:1px solid #e5e7eb}
      @media print{body{padding:16px}}
    </style></head><body>${el.innerHTML}</body></html>`)
    win.document.close()
    win.focus()
    setTimeout(() => { win.print(); win.close() }, 300)
  }

  const fmt = (n: number) => `${currency}${n.toFixed(2)}`

  return (
    <div className="max-w-3xl mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      {/* Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Field label="Invoice #" value={invoiceNo} onChange={setInvoiceNo} />
        <Field label="Currency" value={currency} onChange={setCurrency} />
        <Field label="Date" type="date" value={date} onChange={setDate} />
        <Field label="Due Date" type="date" value={due} onChange={setDue} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Party label="From" value={from} onChange={setFrom} />
        <Party label="Bill To" value={to} onChange={setTo} />
      </div>

      {/* Line items */}
      <div className="space-y-2">
        <div className="grid grid-cols-[1fr_80px_100px_80px] gap-2 px-1">
          {['Description','Qty','Rate','Amount'].map(h => (
            <span key={h} className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{h}</span>
          ))}
        </div>
        {items.map(item => (
          <div key={item.id} className="grid grid-cols-[1fr_80px_100px_80px] gap-2 items-center">
            <input value={item.desc} onChange={e => updateItem(item.id, 'desc', e.target.value)}
              placeholder="Item description"
              className="px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <input type="number" value={item.qty} onChange={e => updateItem(item.id, 'qty', e.target.value)}
              className="px-3 h-9 rounded-lg border bg-card text-sm text-center focus:outline-none focus:ring-2 focus:ring-ring" />
            <input type="number" value={item.rate} onChange={e => updateItem(item.id, 'rate', e.target.value)}
              placeholder="0.00"
              className="px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium flex-1 text-right">
                {fmt((parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0))}
              </span>
              {items.length > 1 && (
                <button onClick={() => setItems(p => p.filter(i => i.id !== item.id))}
                  className="p-1 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>
        ))}
        <button onClick={() => setItems(p => [...p, newItem()])}
          className="flex items-center gap-1.5 text-sm text-primary hover:underline mt-1">
          <Plus size={14} /> Add line item
        </button>
      </div>

      {/* Totals + notes */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Discount %" value={discountPct} onChange={setDiscountPct} type="number" />
            <Field label="Tax %" value={taxPct} onChange={setTaxPct} type="number" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Notes</label>
            <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Payment terms, bank details, thank you note…"
              className="w-full px-3 py-2 rounded-lg border bg-card text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 space-y-2.5 self-start">
          <TRow label="Subtotal" value={fmt(subtotal)} />
          {parseFloat(discountPct) > 0 && <TRow label={`Discount (${discountPct}%)`} value={`-${fmt(discount)}`} />}
          {parseFloat(taxPct) > 0 && <TRow label={`Tax (${taxPct}%)`} value={fmt(tax)} />}
          <TRow label="Total" value={fmt(total)} bold />
        </div>
      </div>

      <button onClick={download}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-lg hover:opacity-90 transition-opacity">
        <Download size={15} /> Download / Print PDF
      </button>

      {/* Hidden print template */}
      <div ref={printRef} className="hidden">
        <div className="header">
          <div className="logo">INVOICE</div>
          <div className="meta">
            <div><strong>{invoiceNo}</strong></div>
            <div>Date: {date}</div>
            {due && <div>Due: {due}</div>}
          </div>
        </div>
        <div className="parties">
          <div className="party">
            <h3>From</h3>
            <p><strong>{from.name}</strong><br />{from.email}<br />{from.address}</p>
          </div>
          <div className="party">
            <h3>Bill To</h3>
            <p><strong>{to.name}</strong><br />{to.email}<br />{to.address}</p>
          </div>
        </div>
        <table>
          <thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
          <tbody>
            {items.map(i => (
              <tr key={i.id}>
                <td>{i.desc || '—'}</td>
                <td>{i.qty}</td>
                <td>{fmt(parseFloat(i.rate) || 0)}</td>
                <td>{fmt((parseFloat(i.qty) || 0) * (parseFloat(i.rate) || 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <table className="totals">
          <tbody>
            <tr><td>Subtotal</td><td>{fmt(subtotal)}</td></tr>
            {parseFloat(discountPct) > 0 && <tr><td>Discount ({discountPct}%)</td><td>-{fmt(discount)}</td></tr>}
            {parseFloat(taxPct) > 0 && <tr><td>Tax ({taxPct}%)</td><td>{fmt(tax)}</td></tr>}
            <tr><td>Total</td><td>{fmt(total)}</td></tr>
          </tbody>
        </table>
        {notes && <div className="notes"><strong>Notes:</strong> {notes}</div>}
      </div>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
    </div>
  )
}

function Party({ label, value, onChange }: { label: string; value: { name: string; email: string; address: string }; onChange: (v: typeof value) => void }) {
  return (
    <div className="rounded-xl border bg-card p-3 space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <input placeholder="Name / Company" value={value.name} onChange={e => onChange({ ...value, name: e.target.value })}
        className="w-full px-3 h-9 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
      <input placeholder="Email" value={value.email} onChange={e => onChange({ ...value, email: e.target.value })}
        className="w-full px-3 h-9 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
      <textarea rows={2} placeholder="Address" value={value.address} onChange={e => onChange({ ...value, address: e.target.value })}
        className="w-full px-3 py-2 rounded-lg border bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
    </div>
  )
}

function TRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between items-center ${bold ? 'pt-2 border-t' : ''}`}>
      <span className={`text-sm ${bold ? 'font-bold' : 'text-muted-foreground'}`}>{label}</span>
      <span className={`font-bold ${bold ? 'text-lg text-primary' : 'text-sm'}`}>{value}</span>
    </div>
  )
}
