import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'
import { downloadText } from '@/core/download-manager'
import { formatBytes } from '@/lib/utils'

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
  <!-- A simple circle -->
  <circle cx="50" cy="50" r="40" fill="#7c3aed" stroke="#000" stroke-width="2"/>
  <text x="50" y="55" text-anchor="middle" fill="white" font-size="14">SVG</text>
</svg>`

export default function SvgOptimizer() {
  const [input, setInput] = useState(SAMPLE_SVG)
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const savings = input && output
    ? Math.round((1 - output.length / input.length) * 100)
    : 0

  async function optimize() {
    setLoading(true)
    setError('')
    try {
      const { optimize } = await import('svgo')
      const result = optimize(input, {
        plugins: [
          'removeDoctype', 'removeXMLProcInst', 'removeComments',
          'removeMetadata', 'removeEditorsNSData', 'cleanupAttrs',
          'mergeStyles', 'inlineStyles', 'minifyStyles', 'cleanupIds',
          'removeUselessDefs', 'cleanupNumericValues', 'convertColors',
          'removeUnknownsAndDefaults', 'removeNonInheritableGroupAttrs',
          'removeUselessStrokeAndFill',
          'cleanupEnableBackground', 'removeHiddenElems', 'removeEmptyText',
          'convertShapeToPath', 'moveElemsAttrsToGroup', 'collapseGroups',
          'convertPathData', 'convertEllipseToCircle', 'convertTransform',
          'removeEmptyAttrs', 'removeEmptyContainers', 'mergePaths',
          'removeUnusedNS', 'sortDefsChildren', 'removeTitle', 'removeDesc',
        ],
      })
      setOutput(result.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Optimization failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ToolLayout
      toolId="svg-optimizer"
      name="SVG Optimizer"
      description="Clean and minify SVG files by removing comments, metadata and redundant attributes."
      category="images"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Input SVG</label>
              <span className="text-xs text-muted-foreground">{formatBytes(new Blob([input]).size)}</span>
            </div>
            <Textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              className="min-h-[280px] text-xs font-mono"
              spellCheck={false}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Optimized SVG</label>
              {output && (
                <span className="text-xs font-medium text-green-600 dark:text-green-400">
                  -{savings}% smaller · {formatBytes(new Blob([output]).size)}
                </span>
              )}
            </div>
            <Textarea
              readOnly
              value={output}
              placeholder="Optimized SVG will appear here…"
              className="min-h-[280px] text-xs font-mono bg-muted/30"
            />
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {output && (
          <div className="flex items-center gap-2 rounded-xl border bg-muted/30 p-3">
            <div
              className="h-16 w-16 shrink-0 rounded border bg-white flex items-center justify-center"
              dangerouslySetInnerHTML={{ __html: output }}
            />
            <p className="text-xs text-muted-foreground">Preview</p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button onClick={optimize} disabled={!input.trim() || loading}>
            {loading ? 'Optimizing…' : 'Optimize'}
          </Button>
          {output && (
            <>
              <CopyButton text={output} />
              <Button variant="outline" size="sm" onClick={() => downloadText(output, 'optimized.svg', 'image/svg+xml')}>
                Download
              </Button>
            </>
          )}
        </div>
      </div>
    </ToolLayout>
  )
}
