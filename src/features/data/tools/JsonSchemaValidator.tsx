import { useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

const DEFAULT_SCHEMA = JSON.stringify({
  type: 'object',
  required: ['name', 'age'],
  properties: {
    name: { type: 'string', minLength: 1 },
    age: { type: 'number', minimum: 0 },
    email: { type: 'string', format: 'email' },
  },
  additionalProperties: false,
}, null, 2)

const DEFAULT_DATA = JSON.stringify({ name: 'Alice', age: 30, email: 'alice@example.com' }, null, 2)

interface ValidationResult {
  valid: boolean
  errors: string[]
}

export default function JsonSchemaValidator() {
  const [schema, setSchema] = useState(DEFAULT_SCHEMA)
  const [data, setData] = useState(DEFAULT_DATA)
  const [result, setResult] = useState<ValidationResult | null>(null)
  const [loading, setLoading] = useState(false)

  async function validate() {
    setLoading(true)
    try {
      const Ajv = (await import('ajv')).default
      const addFormats = (await import('ajv-formats')).default
      const ajv = new Ajv({ allErrors: true })
      addFormats(ajv)

      const parsedSchema = JSON.parse(schema)
      const parsedData = JSON.parse(data)
      const validate = ajv.compile(parsedSchema)
      const valid = validate(parsedData)

      setResult({
        valid: !!valid,
        errors: validate.errors?.map(e => `${e.instancePath || '(root)'} ${e.message}`) ?? [],
      })
    } catch (e) {
      setResult({ valid: false, errors: [e instanceof Error ? e.message : 'Parse error'] })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ToolLayout
      toolId="json-schema-validator"
      name="JSON Schema Validator"
      description="Validate JSON data against a JSON Schema definition using AJV."
      category="data"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">JSON Schema</label>
            <Textarea
              value={schema}
              onChange={e => setSchema(e.target.value)}
              className="min-h-[280px] text-xs font-mono"
              spellCheck={false}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">JSON Data</label>
            <Textarea
              value={data}
              onChange={e => setData(e.target.value)}
              className="min-h-[280px] text-xs font-mono"
              spellCheck={false}
            />
          </div>
        </div>

        <Button onClick={validate} disabled={loading}>
          {loading ? 'Validating…' : 'Validate'}
        </Button>

        {result && (
          <div className={`rounded-xl border p-4 space-y-2 ${result.valid ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30' : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30'}`}>
            <div className="flex items-center gap-2">
              {result.valid
                ? <CheckCircle2 className="h-5 w-5 text-green-500" />
                : <XCircle className="h-5 w-5 text-red-500" />}
              <span className="font-semibold text-sm">
                {result.valid ? 'Valid — data matches the schema' : `Invalid — ${result.errors.length} error${result.errors.length !== 1 ? 's' : ''}`}
              </span>
            </div>
            {result.errors.length > 0 && (
              <ul className="space-y-1 pl-7">
                {result.errors.map((e, i) => (
                  <li key={i} className="text-xs font-mono text-red-700 dark:text-red-400">{e}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
