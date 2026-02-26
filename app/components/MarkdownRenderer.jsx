'use client'

export default function MarkdownRenderer({ content }) {
  const rendered = content
    .replace(/^### (.*$)/gm, '<h3 style="color:#00e5ff;font-size:1rem;font-weight:700;margin:1.2rem 0 0.4rem;letter-spacing:0.05em;">$1</h3>')
    .replace(/^## (.*$)/gm, '<h2 style="color:#00e5ff;font-size:1.15rem;font-weight:800;margin:1.5rem 0 0.5rem;letter-spacing:0.06em;border-bottom:1px solid rgba(0,229,255,0.2);padding-bottom:0.3rem;">$1</h2>')
    .replace(/^# (.*$)/gm, '<h1 style="color:#00e5ff;font-size:1.3rem;font-weight:900;margin:1.5rem 0 0.6rem;">$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#e0f7fa;font-weight:700;">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em style="color:#b2ebf2;">$1</em>')
    .replace(/`([^`]+)`/g, '<code style="background:rgba(0,229,255,0.12);color:#00e5ff;padding:0.1em 0.4em;border-radius:3px;font-size:0.85em;font-family:\'IBM Plex Mono\',monospace;">$1</code>')
    .replace(/^---$/gm, '<hr style="border:none;border-top:1px solid rgba(0,229,255,0.15);margin:1rem 0;"/>')
    .replace(/^\- (.*$)/gm, '<li style="color:#b2ebf2;margin:0.25rem 0 0.25rem 1rem;list-style:none;padding-left:0.75rem;border-left:2px solid rgba(0,229,255,0.3);">$1</li>')
    .replace(/^\d+\. (.*$)/gm, '<li style="color:#b2ebf2;margin:0.3rem 0 0.3rem 1rem;list-style:decimal;margin-left:1.5rem;">$1</li>')
    .replace(/\n\n/g, '</p><p style="margin:0.6rem 0;color:#cfd8dc;line-height:1.7;">')
    .replace(/\n/g, '<br/>')

  return (
    <div
      style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.88rem', lineHeight: '1.8' }}
      dangerouslySetInnerHTML={{
        __html: `<p style="margin:0.6rem 0;color:#cfd8dc;line-height:1.7;">${rendered}</p>`,
      }}
    />
  )
}
