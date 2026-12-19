import { CodeFormatter } from '@/features/developer/components/CodeFormatter'

function formatCss(code: string): string {
  return code
    .replace(/\s*{\s*/g, ' {\n  ')
    .replace(/;\s*/g, ';\n  ')
    .replace(/\s*}\s*/g, '\n}\n')
    .replace(/,\s*(?=[^}]*{)/g, ',\n')
    .replace(/  \n}/g, '\n}')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export default function CssFormatter() {
  return (
    <CodeFormatter
      toolId="css-formatter"
      name="CSS Formatter"
      description="Format and prettify CSS stylesheets."
      category="developer"
      language="CSS"
      placeholder="body{margin:0;padding:0;font-family:sans-serif}"
      format={formatCss}
      downloadExt="css"
      downloadMime="text/css"
    />
  )
}
