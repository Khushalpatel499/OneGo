import { ToolLayout } from '@/components/common/ToolLayout'
import { Lock } from 'lucide-react'

export default function PdfPasswordProtector() {
  return (
    <ToolLayout
      toolId="pdf-password"
      name="PDF Password Protector"
      description="Add or remove password protection from PDF files."
      category="pdf"
    >
      <div className="rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-800/50 dark:bg-amber-950/20 p-6 text-center space-y-3">
        <div className="flex justify-center">
          <div className="rounded-full bg-amber-100 dark:bg-amber-900/40 p-3">
            <Lock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          </div>
        </div>
        <h3 className="font-semibold text-amber-900 dark:text-amber-200">Not available in browser</h3>
        <p className="text-sm text-amber-800 dark:text-amber-300 max-w-sm mx-auto leading-relaxed">
          PDF encryption requires native cryptography libraries that cannot run in a browser sandbox.
          Use a desktop tool like <strong>qpdf</strong>, <strong>LibreOffice</strong>, or <strong>Adobe Acrobat</strong> to password-protect PDFs.
        </p>
      </div>
    </ToolLayout>
  )
}
