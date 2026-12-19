import { ShieldCheck } from 'lucide-react'

export function PrivacyNotice() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm dark:border-green-900 dark:bg-green-950/30">
      <ShieldCheck className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 shrink-0" />
      <p className="text-green-800 dark:text-green-300">
        <span className="font-medium">100% private.</span> Your files are processed entirely in your browser and never uploaded to any server.
      </p>
    </div>
  )
}
