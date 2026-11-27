import { parseFragment, serialize } from 'parse5'

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] ?? ch))

function inline(source: string): string {
  let s = escapeHtml(source)
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>')
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>')
  s = s.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, href) => /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(String(href).trim()) ? `<a href="${escapeHtml(String(href).trim())}" target="_blank" rel="noopener noreferrer">${label}</a>` : label)
  return s
}

/** Render Markdown while escaping raw HTML. */
export function markdownToHtml(markdown?: string | null): string {
  if (!markdown?.trim()) return ''
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n')
  const out: string[] = []
  let paragraph: string[] = [], list: 'ul'|'ol'|null = null, quote: string[] = [], table: string[][] = [], code: string[] = [], inCode = false
  const closeParagraph = () => { if (paragraph.length) { out.push(`<p>${paragraph.map(inline).join('<br>')}</p>`); paragraph=[] } }
  const closeList = () => { if (list) { out.push(`</${list}>`); list=null } }
  const closeQuote = () => { if (quote.length) { out.push(`<blockquote>${quote.map(x=>`<p>${inline(x)}</p>`).join('')}</blockquote>`); quote=[] } }
  const closeTable = () => { if (table.length) { const rows=table.filter(r=>!r.every(c=>/^:?-{3,}:?$/.test(c.trim()))); if(rows.length){out.push('<div class="markdown-table-wrap"><table><thead><tr>'+rows[0].map(c=>`<th>${inline(c)}</th>`).join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+rows[0].map((_,i)=>`<td>${inline(r[i]||'')}</td>`).join('')+'</tr>').join('')+'</tbody></table></div>')} table=[] } }
  const flush = () => { closeParagraph(); closeList(); closeQuote(); closeTable() }
  for (const raw of lines) {
    const line=raw.trim()
    if (/^```/.test(line)) { if (!inCode) { flush(); inCode=true; } else { out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`); code=[]; inCode=false; } continue }
    if (inCode) { code.push(raw); continue }
    if (!line) { flush(); continue }
    if (/^\|.*\|$/.test(line)) { closeParagraph();closeList();closeQuote();table.push(line.slice(1,-1).split('|').map(c=>c.trim()));continue }
    if (/^#{1,4}\s+/.test(line)) { flush(); const m=line.match(/^(#{1,4})\s+(.*)$/)!; const level=m[1].length;out.push(`<h${level}>${inline(m[2])}</h${level}>`);continue }
    if (/^---+$|^\*\*\*+$/.test(line)) { flush();out.push('<hr>');continue }
    if (/^>\s?/.test(line)) { closeParagraph();closeList();closeTable();quote.push(line.replace(/^>\s?/,''));continue }
    const lm=line.match(/^([-*+]\s+|\d+[.)]\s+)(.*)$/)
    if(lm){closeParagraph();closeQuote();closeTable();const type=/^\d/.test(lm[1])?'ol':'ul';if(list!==type){closeList();list=type;out.push(`<${list}>`)}out.push(`<li>${inline(lm[2])}</li>`);continue}
    closeList();closeQuote();closeTable();paragraph.push(line)
  }
  if (inCode) out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`)
  flush()
  return out.join('\n')
}

// Plan descriptions may be Markdown OR HTML authored in the XBoard plan editor.
// Parse HTML as a fragment and keep only presentation tags/attributes needed by plan cards.
const allowedTags = new Set('div span p br hr strong b em i u s small sub sup ul ol li h1 h2 h3 h4 blockquote table thead tbody tr th td a svg path circle g rect line polygon polyline ellipse'.split(' '))
const dropWithContent = new Set(['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'video', 'audio', 'foreignobject'])
const globalAttrs = new Set(['class', 'title', 'role', 'aria-label'])
const svgAttrs = new Set(['viewbox', 'width', 'height', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'd', 'cx', 'cy', 'r', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'points', 'xmlns'])
const styleProps = new Set(['display','font-size','font-weight','font-style','line-height','color','background','background-color','margin','margin-top','margin-right','margin-bottom','margin-left','padding','padding-top','padding-right','padding-bottom','padding-left','border','border-top','border-bottom','border-left','border-right','border-radius','width','height','max-width','min-width','white-space','text-align','vertical-align','align-items','justify-content','flex-wrap','flex-direction','gap','column-gap','row-gap','overflow','overflow-wrap','box-sizing'])
function cleanStyle(value: string): string {
  return value.split(';').map(part => {
    const index = part.indexOf(':')
    if (index < 1) return ''
    const property = part.slice(0, index).trim().toLowerCase()
    const val = part.slice(index + 1).trim()
    if (!styleProps.has(property) || !val || /url\s*\(|expression\s*\(|javascript:|@import|behavior\s*:|\\/i.test(val)) return ''
    if (!/^[\w\s#(),.%+\-/!]+$/.test(val)) return ''
    return `${property}:${val}`
  }).filter(Boolean).join(';')
}
function sanitizeNode(node: any): any[] {
  if (node.nodeName === '#text') return [node]
  if (node.nodeName === '#comment') return []
  const tag = String(node.tagName || node.nodeName || '').toLowerCase()
  if (dropWithContent.has(tag)) return []
  const children = (node.childNodes || []).flatMap((child: any) => sanitizeNode(child))
  if (!allowedTags.has(tag)) return children
  const attrs = (node.attrs || []).flatMap((attr: any) => {
    const name = String(attr.name).toLowerCase()
    let value = String(attr.value ?? '')
    if (name.startsWith('on') || name === 'srcdoc' || name === 'xmlns:xlink') return []
    if (name === 'style') {
      value = cleanStyle(value)
      return value ? [{ ...attr, value }] : []
    }
    if (globalAttrs.has(name) || (tag === 'svg' && svgAttrs.has(name)) || (tag !== 'svg' && tag !== 'path' && tag !== 'circle' && tag !== 'g' && tag !== 'rect' && tag !== 'line' && tag !== 'polygon' && tag !== 'polyline' && tag !== 'ellipse' && ['width','height'].includes(name))) return [{ ...attr, name, value }]
    if (['path','circle','g','rect','line','polygon','polyline','ellipse'].includes(tag) && svgAttrs.has(name)) return [{ ...attr, name, value }]
    if (tag === 'a' && name === 'href' && /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(value.trim())) return [{ ...attr, value: value.trim() }]
    if (tag === 'a' && name === 'target' && value === '_blank') return [{ ...attr, value }]
    if (tag === 'a' && name === 'rel') return [{ ...attr, value: 'noopener noreferrer' }]
    return []
  })
  if (tag === 'a') {
    const href = attrs.find((attr: any) => attr.name === 'href')?.value || ''
    const opensNewTab = /^https?:\/\//i.test(String(href)) || attrs.some((attr: any) => attr.name === 'target' && attr.value === '_blank')
    if (opensNewTab) {
      const filtered = attrs.filter((attr: any) => attr.name !== 'target' && attr.name !== 'rel')
      filtered.push({ name: 'target', value: '_blank' }, { name: 'rel', value: 'noopener noreferrer' })
      node.attrs = filtered
    } else node.attrs = attrs.filter((attr: any) => attr.name !== 'target' && attr.name !== 'rel')
  } else node.attrs = attrs
  node.childNodes = children
  return [node]
}
export function planDescriptionToHtml(source?: string | null): string {
  if (!source?.trim()) return ''
  // HTML from the plan editor is parsed and sanitized; plain text/Markdown uses the Markdown renderer.
  if (!/<\/?[a-z][\s\S]*?>/i.test(source)) return markdownToHtml(source)
  const fragment: any = parseFragment(source)
  fragment.childNodes = (fragment.childNodes || []).flatMap((node: any) => sanitizeNode(node))
  return serialize(fragment)
}
