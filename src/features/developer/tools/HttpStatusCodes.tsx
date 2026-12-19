import { useState } from 'react'
import { Search } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'
import { useDebounce } from '@/hooks/useDebounce'

const CODES = [
  // 1xx
  { code: 100, name: 'Continue', desc: 'The server has received the request headers and the client should proceed.' },
  { code: 101, name: 'Switching Protocols', desc: 'The server is switching protocols as requested by the client.' },
  { code: 102, name: 'Processing', desc: 'The server has received and is processing the request, but no response is available yet.' },
  // 2xx
  { code: 200, name: 'OK', desc: 'The request has succeeded.' },
  { code: 201, name: 'Created', desc: 'The request has been fulfilled and a new resource has been created.' },
  { code: 202, name: 'Accepted', desc: 'The request has been accepted for processing, but processing is not complete.' },
  { code: 204, name: 'No Content', desc: 'The server successfully processed the request and is not returning any content.' },
  { code: 206, name: 'Partial Content', desc: 'The server is delivering only part of the resource due to a range header.' },
  // 3xx
  { code: 301, name: 'Moved Permanently', desc: 'The URL of the requested resource has been changed permanently.' },
  { code: 302, name: 'Found', desc: 'The URI of requested resource has been changed temporarily.' },
  { code: 304, name: 'Not Modified', desc: 'The client can use its cached version of the resource.' },
  { code: 307, name: 'Temporary Redirect', desc: 'The request should be repeated with another URI but future requests can still use the original URI.' },
  { code: 308, name: 'Permanent Redirect', desc: 'The request and all future requests should be repeated using another URI.' },
  // 4xx
  { code: 400, name: 'Bad Request', desc: 'The server cannot process the request due to a client error.' },
  { code: 401, name: 'Unauthorized', desc: 'Authentication is required and has failed or has not been provided.' },
  { code: 403, name: 'Forbidden', desc: 'The server understood the request but refuses to authorize it.' },
  { code: 404, name: 'Not Found', desc: 'The requested resource could not be found on the server.' },
  { code: 405, name: 'Method Not Allowed', desc: 'The request method is not supported for the requested resource.' },
  { code: 408, name: 'Request Timeout', desc: 'The server timed out waiting for the request.' },
  { code: 409, name: 'Conflict', desc: 'The request conflicts with the current state of the server.' },
  { code: 410, name: 'Gone', desc: 'The resource requested is no longer available and will not be available again.' },
  { code: 413, name: 'Payload Too Large', desc: 'The request is larger than the server is willing or able to process.' },
  { code: 414, name: 'URI Too Long', desc: 'The URI provided was too long for the server to process.' },
  { code: 415, name: 'Unsupported Media Type', desc: 'The media format of the requested data is not supported by the server.' },
  { code: 422, name: 'Unprocessable Entity', desc: 'The request was well-formed but was unable to be followed due to semantic errors.' },
  { code: 429, name: 'Too Many Requests', desc: 'The user has sent too many requests in a given amount of time (rate limiting).' },
  // 5xx
  { code: 500, name: 'Internal Server Error', desc: 'The server encountered an unexpected condition that prevented it from fulfilling the request.' },
  { code: 501, name: 'Not Implemented', desc: 'The server does not support the functionality required to fulfill the request.' },
  { code: 502, name: 'Bad Gateway', desc: 'The server received an invalid response from an upstream server.' },
  { code: 503, name: 'Service Unavailable', desc: 'The server is not ready to handle the request, often due to maintenance or overload.' },
  { code: 504, name: 'Gateway Timeout', desc: 'The server did not receive a timely response from an upstream server.' },
]

const COLOR: Record<number, string> = {
  1: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  2: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  3: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400',
  4: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  5: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400',
}

export default function HttpStatusCodes() {
  const [query, setQuery] = useState('')
  const q = useDebounce(query.toLowerCase(), 150)

  const filtered = CODES.filter(c =>
    String(c.code).includes(q) ||
    c.name.toLowerCase().includes(q) ||
    c.desc.toLowerCase().includes(q)
  )

  return (
    <ToolLayout toolId="http-status-codes" name="HTTP Status Code Reference" description="Searchable reference for all HTTP status codes with descriptions." category="developer">
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by code or name…" className="pl-9" value={query} onChange={e => setQuery(e.target.value)} />
        </div>

        <div className="space-y-2">
          {filtered.map(c => (
            <div key={c.code} className="flex items-start gap-3 rounded-xl border bg-card px-4 py-3">
              <span className={`shrink-0 rounded-lg px-2.5 py-1 text-sm font-bold font-mono ${COLOR[Math.floor(c.code / 100)]}`}>
                {c.code}
              </span>
              <div>
                <p className="text-sm font-semibold">{c.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{c.desc}</p>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No results for "{query}"</p>}
        </div>
      </div>
    </ToolLayout>
  )
}
