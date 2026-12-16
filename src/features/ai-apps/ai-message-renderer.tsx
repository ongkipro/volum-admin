import { Fragment, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'

export type AiImagePreview = {
  title: string
  subtitle: string
  variant: 'design' | 'document' | 'video' | 'archive'
}

const AI_PREVIEW_IMAGE_BY_VARIANT: Record<AiImagePreview['variant'], string> = {
  design: '/images/academy/design-systems.jpg',
  document: '/images/academy/analytics.jpg',
  video: '/images/academy/ai-workflows.jpg',
  archive: '/images/real-estate/office.jpg',
}

type Segment =
  | { kind: 'text'; value: string }
  | { kind: 'code'; lang: string; code: string }

const CODE_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b(?:import|from|export|async|function|const|let|return|await|type|interface|if|else|try|catch|throw|new|app|true|false|null|undefined)\b|\b(?:display|justify-content|align-items|place-items|height|width|grid-template-columns|gap|padding|border-radius|flex|grid|center)\b|\.[A-Za-z_][\w-]*|\b\d+(?:\.\d+)?(?:vh|vw|px|rem|em|%|ms|s)?\b|\b[A-Za-z_][\w]*(?=\())/g

const KEYWORD_SET = new Set([
  'import',
  'from',
  'export',
  'async',
  'function',
  'const',
  'let',
  'return',
  'await',
  'type',
  'interface',
  'if',
  'else',
  'try',
  'catch',
  'throw',
  'new',
  'true',
  'false',
  'null',
  'undefined',
])

const CSS_PROP_SET = new Set([
  'display',
  'justify-content',
  'align-items',
  'place-items',
  'height',
  'width',
  'grid-template-columns',
  'gap',
  'padding',
  'border-radius',
])

function tokenizeCodeLine(line: string, keyPrefix: string) {
  const nodes: React.ReactNode[] = []
  let lastIndex = 0
  let partIdx = 0
  CODE_TOKEN_RE.lastIndex = 0

  for (
    let match = CODE_TOKEN_RE.exec(line);
    match;
    match = CODE_TOKEN_RE.exec(line)
  ) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index))
    }
    const token = match[0]
    let colorClass = 'text-[#e1e4e8]'

    if (token.startsWith('//') || token.startsWith('/*')) {
      colorClass = 'text-[#8b949e]'
    } else if (
      token.startsWith("'") ||
      token.startsWith('"') ||
      token.startsWith('`')
    ) {
      colorClass = 'text-[#9ecbff]'
    } else if (KEYWORD_SET.has(token)) {
      colorClass = 'text-[#f97583]'
    } else if (
      token.startsWith('.') ||
      (!CSS_PROP_SET.has(token) && /^[A-Za-z_]/.test(token))
    ) {
      colorClass = token === 'app' ? 'text-[#79b8ff]' : 'text-[#b392f0]'
    } else if (CSS_PROP_SET.has(token) || /^\d/.test(token)) {
      colorClass = 'text-[#79b8ff]'
    }

    partIdx += 1
    nodes.push(
      <span key={`${keyPrefix}-${partIdx}`} className={colorClass}>
        {token}
      </span>
    )
    lastIndex = match.index + token.length
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex))
  }
  return nodes
}

function CodeBlockCard({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(code)
    setCopied(true)
    toast.success('Copied code snippet.')
    window.setTimeout(() => setCopied(false), 1800)
  }

  const lines = code.split('\n')

  return (
    <div className='my-1 overflow-hidden rounded-xl border border-border/80 bg-[#1e242c] text-[#e1e4e8]'>
      <div className='flex items-center justify-between border-b border-white/10 bg-[#181d24] px-3.5 py-2'>
        <span className='font-mono text-xs text-slate-400'>
          {lang || 'code'}
        </span>
        <button
          type='button'
          onClick={handleCopy}
          className='inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs text-slate-300 transition-colors hover:bg-white/10 hover:text-white'
        >
          {copied ? (
            <>
              <Check className='size-3.5 text-emerald-400' aria-hidden='true' />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className='size-3.5' aria-hidden='true' />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      <div className='overflow-x-auto'>
        <pre className='px-4 py-3.5 font-mono text-[13px] leading-relaxed'>
          <code>
            {lines.map((line, lineIdx) => (
              <Fragment key={lineIdx}>
                {tokenizeCodeLine(line, `${lineIdx}`)}
                {lineIdx < lines.length - 1 ? '\n' : null}
              </Fragment>
            ))}
          </code>
        </pre>
      </div>
    </div>
  )
}

function renderInlineMarkdown(text: string) {
  const parts: React.ReactNode[] = []
  const re = /(`[^`]+`|\*\*[^*]+\*\*)/g
  let lastIndex = 0
  let idx = 0

  for (let match = re.exec(text); match; match = re.exec(text)) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    idx += 1
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={idx}
          className='rounded-sm border border-border/70 bg-background/80 px-1.5 py-0.5 font-mono text-xs text-foreground dark:bg-background/60'
        >
          {token.slice(1, -1)}
        </code>
      )
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={idx} className='font-semibold text-foreground'>
          {token.slice(2, -2)}
        </strong>
      )
    }
    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }
  return parts
}

function ProseBlock({ text }: { text: string }) {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)

  return (
    <>
      {blocks.map((block, bIdx) => {
        const lines = block.split('\n').map((l) => l.trimEnd())
        const isUnordered = lines.every((l) => /^[-*]\s+/.test(l))
        const isOrdered = lines.every((l) => /^\d+\.\s+/.test(l))

        if (isUnordered) {
          return (
            <ul key={bIdx} className='list-disc space-y-1.5 ps-5'>
              {lines.map((line, lIdx) => (
                <li key={lIdx}>
                  {renderInlineMarkdown(line.replace(/^[-*]\s+/, ''))}
                </li>
              ))}
            </ul>
          )
        }

        if (isOrdered) {
          return (
            <ol key={bIdx} className='list-decimal space-y-1.5 ps-5'>
              {lines.map((line, lIdx) => (
                <li key={lIdx}>
                  {renderInlineMarkdown(line.replace(/^\d+\.\s+/, ''))}
                </li>
              ))}
            </ol>
          )
        }

        return (
          <p key={bIdx} className='whitespace-pre-line'>
            {renderInlineMarkdown(block)}
          </p>
        )
      })}
    </>
  )
}

function splitMarkdownSegments(content: string): Segment[] {
  const segments: Segment[] = []
  const fenceRe = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g
  let lastIndex = 0

  for (
    let match = fenceRe.exec(content);
    match;
    match = fenceRe.exec(content)
  ) {
    const before = content.slice(lastIndex, match.index).trim()
    if (before) {
      segments.push({ kind: 'text', value: before })
    }
    segments.push({
      kind: 'code',
      lang: match[1] || 'code',
      code: match[2].replace(/\n$/, ''),
    })
    lastIndex = match.index + match[0].length
  }

  const tail = content.slice(lastIndex).trim()
  if (tail) {
    segments.push({ kind: 'text', value: tail })
  }
  return segments
}

export function AiMessageContent({
  content,
  imagePreview,
}: {
  content: string
  imagePreview?: AiImagePreview
}) {
  const segments = splitMarkdownSegments(content)

  return (
    <div className='space-y-3 text-sm leading-relaxed'>
      {segments.map((seg, idx) =>
        seg.kind === 'code' ? (
          <CodeBlockCard key={idx} lang={seg.lang} code={seg.code} />
        ) : (
          <ProseBlock key={idx} text={seg.value} />
        )
      )}

      {imagePreview && (
        <div className='mt-2 max-w-sm overflow-hidden rounded-xl border bg-card'>
          <img
            src={AI_PREVIEW_IMAGE_BY_VARIANT[imagePreview.variant]}
            alt={imagePreview.title}
            className='aspect-[16/10] w-full object-cover'
          />
          <div className='flex items-center justify-between border-t px-3 py-2 text-xs text-muted-foreground'>
            <span className='truncate font-medium text-foreground'>
              {imagePreview.title}
            </span>
            <span className='shrink-0'>{imagePreview.subtitle}</span>
          </div>
        </div>
      )}
    </div>
  )
}
