'use client'

import { useState, useRef, useCallback } from 'react'
import MarkdownRenderer from './components/MarkdownRenderer'

// ─── Parsers ────────────────────────────────────────────────────────────────

function parseCSV(text) {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return null
  const headers = lines[0].split(',').map((h) => h.replace(/"/g, '').trim())
  const rows = lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => v.replace(/"/g, '').trim())
    const obj = {}
    headers.forEach((h, i) => (obj[h] = vals[i] ?? ''))
    return obj
  })
  return { headers, rows }
}

function parseJSON(text) {
  const data = JSON.parse(text)
  const arr = Array.isArray(data) ? data : data.data || Object.values(data)[0]
  if (!Array.isArray(arr) || arr.length === 0) return null
  const headers = Object.keys(arr[0])
  return { headers, rows: arr }
}

function dataToText(parsed, filename) {
  const { headers, rows } = parsed
  const preview = rows.slice(0, 100)
  const lines = [headers.join(',')]
  preview.forEach((r) => lines.push(headers.map((h) => r[h] ?? '').join(',')))
  return `File: ${filename}\nRows: ${rows.length}, Columns: ${headers.length}\n\nDATA (first ${preview.length} rows):\n${lines.join('\n')}`
}

// ─── Quick action buttons ────────────────────────────────────────────────────

const QUICK_ACTIONS = [
  'Executive summary',
  'Code only',
  'Be technical',
  'Automate this',
  'Find anomalies',
  'Top insights only',
  'Predict trends',
  'Segment analysis',
]

// ─── Main Component ──────────────────────────────────────────────────────────

export default function Home() {
  const [file, setFile] = useState(null)
  const [parsed, setParsed] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('chat')

  const fileRef = useRef()
  const chatRef = useRef()
  const conversationRef = useRef([])

  const scrollToBottom = () => {
    setTimeout(() => chatRef.current?.scrollTo({ top: 99999, behavior: 'smooth' }), 100)
  }

  // ── Call our secure API route ──────────────────────────────────────────────
  const callAPI = async (conversationMessages) => {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: conversationMessages }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'API error')
    return data.reply
  }

  // ── Handle file upload ────────────────────────────────────────────────────
  const handleFile = useCallback(async (f) => {
    setError('')
    setParsed(null)
    setMessages([])
    conversationRef.current = []

    const text = await f.text()
    let p = null

    try {
      if (f.name.endsWith('.json')) p = parseJSON(text)
      else p = parseCSV(text)
    } catch {
      setError('Could not parse file. Ensure it is a valid CSV or JSON.')
      return
    }

    if (!p) {
      setError('File appears empty or unreadable.')
      return
    }

    setFile(f)
    setParsed(p)
    setActiveTab('chat')
    runFullAnalysis(p, f.name)
  }, [])

  // ── Auto-run full analysis on upload ─────────────────────────────────────
  const runFullAnalysis = async (parsedData, filename) => {
    setLoading(true)
    setError('')

    const dataText = dataToText(parsedData, filename)
    const userMsg = {
      role: 'user',
      content: `Please perform a full automated analysis on the following dataset:\n\n${dataText}`,
    }

    const newConversation = [userMsg]
    conversationRef.current = newConversation

    const displayMsg = {
      role: 'user',
      content: `📂 **${filename}** uploaded — ${parsedData.rows.length} rows × ${parsedData.headers.length} columns\n\nRunning full automated analysis pipeline...`,
    }
    setMessages([displayMsg])

    try {
      const reply = await callAPI(newConversation)
      const assistantMsg = { role: 'assistant', content: reply }
      conversationRef.current = [...newConversation, assistantMsg]
      setMessages([displayMsg, { role: 'assistant', content: reply }])
    } catch (err) {
      setError(err.message)
    }

    setLoading(false)
    scrollToBottom()
  }

  // ── Send follow-up message ────────────────────────────────────────────────
  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userText = input.trim()
    setInput('')
    setLoading(true)

    const userMsg = { role: 'user', content: userText }
    const newConversation = [...conversationRef.current, userMsg]
    conversationRef.current = newConversation
    setMessages((prev) => [...prev, { role: 'user', content: userText }])

    try {
      const reply = await callAPI(newConversation)
      const assistantMsg = { role: 'assistant', content: reply }
      conversationRef.current = [...newConversation, assistantMsg]
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
    } catch (err) {
      setError(err.message)
    }

    setLoading(false)
    scrollToBottom()
  }

  const onDrop = (e) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: '100vh',
      background: '#050a0e',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: "'IBM Plex Mono', monospace",
    }}>

      {/* Scanline overlay */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 1px, transparent 1px, transparent 2px)',
        pointerEvents: 'none', zIndex: 1000,
      }} />

      {/* ── Header ── */}
      <header style={{
        padding: '1rem 2rem',
        borderBottom: '1px solid rgba(0,229,255,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(0,229,255,0.02)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: 36, height: 36, borderRadius: '6px',
            border: '1px solid rgba(0,229,255,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,229,255,0.08)', fontSize: '1.2rem',
          }}>⬡</div>
          <div>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.4rem', letterSpacing: '0.12em', color: '#00e5ff' }}>
              DATACORE AI
            </div>
            <div style={{ fontSize: '0.6rem', color: 'rgba(0,229,255,0.5)', letterSpacing: '0.2em' }}>
              SENIOR BI AUTOMATION AGENT v2.0
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {file && (
            <span style={{ fontSize: '0.7rem', color: 'rgba(0,229,255,0.6)', letterSpacing: '0.1em' }}>
              ▸ {file.name} ({parsed?.rows.length}R × {parsed?.headers.length}C)
            </span>
          )}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            fontSize: '0.65rem',
            color: parsed ? '#00e5ff' : 'rgba(0,229,255,0.3)',
            letterSpacing: '0.15em',
          }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%',
              background: parsed ? '#00e5ff' : 'rgba(0,229,255,0.2)',
              boxShadow: parsed ? '0 0 8px #00e5ff' : 'none',
              animation: parsed ? 'pulse 2s infinite' : 'none',
            }} />
            {parsed ? 'ACTIVE' : 'STANDBY'}
          </div>
        </div>
      </header>

      {/* ── Body ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', height: 'calc(100vh - 65px)' }}>

        {/* ── Sidebar ── */}
        <aside style={{
          width: 240, borderRight: '1px solid rgba(0,229,255,0.1)',
          background: 'rgba(0,229,255,0.02)',
          display: 'flex', flexDirection: 'column',
          padding: '1.2rem 0.8rem', gap: '0.5rem',
          overflowY: 'auto',
        }}>
          {/* Upload zone */}
          <div
            onDrop={onDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileRef.current.click()}
            style={{
              border: '1px dashed rgba(0,229,255,0.3)',
              borderRadius: '6px', padding: '1.2rem 0.8rem',
              textAlign: 'center', cursor: 'pointer',
              background: 'rgba(0,229,255,0.03)',
              marginBottom: '0.5rem', transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0,229,255,0.07)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(0,229,255,0.03)')}
          >
            <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>⬆</div>
            <div style={{ fontSize: '0.65rem', color: 'rgba(0,229,255,0.6)', letterSpacing: '0.1em' }}>
              DROP DATA FILE
            </div>
            <div style={{ fontSize: '0.55rem', color: 'rgba(0,229,255,0.35)', marginTop: '0.3rem' }}>
              CSV · JSON
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json"
            style={{ display: 'none' }}
            onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
          />

          {/* Quick commands */}
          <div style={{ fontSize: '0.6rem', color: 'rgba(0,229,255,0.35)', letterSpacing: '0.15em', padding: '0.3rem 0.4rem', marginTop: '0.5rem' }}>
            QUICK COMMANDS
          </div>
          {QUICK_ACTIONS.map((a) => (
            <button
              key={a}
              onClick={() => setInput(a)}
              disabled={!parsed}
              style={{
                background: 'transparent',
                border: '1px solid rgba(0,229,255,0.12)',
                borderRadius: '4px', padding: '0.45rem 0.6rem',
                color: parsed ? 'rgba(0,229,255,0.6)' : 'rgba(0,229,255,0.2)',
                fontSize: '0.65rem', cursor: parsed ? 'pointer' : 'not-allowed',
                textAlign: 'left', letterSpacing: '0.05em', transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => { if (parsed) { e.currentTarget.style.background = 'rgba(0,229,255,0.08)'; e.currentTarget.style.color = '#00e5ff' } }}
              onMouseLeave={(e) => { if (parsed) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(0,229,255,0.6)' } }}
            >
              ▸ {a}
            </button>
          ))}

          {/* Column list */}
          {parsed && (
            <>
              <div style={{ fontSize: '0.6rem', color: 'rgba(0,229,255,0.35)', letterSpacing: '0.15em', padding: '0.3rem 0.4rem', marginTop: '1rem' }}>
                COLUMNS ({parsed.headers.length})
              </div>
              {parsed.headers.map((h) => (
                <div key={h} style={{
                  fontSize: '0.62rem', color: 'rgba(0,229,255,0.5)',
                  padding: '0.25rem 0.6rem',
                  borderLeft: '2px solid rgba(0,229,255,0.15)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {h}
                </div>
              ))}
            </>
          )}
        </aside>

        {/* ── Main Content ── */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Tabs */}
          {parsed && (
            <div style={{ display: 'flex', borderBottom: '1px solid rgba(0,229,255,0.1)', background: 'rgba(0,0,0,0.3)' }}>
              {['chat', 'data'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '0.6rem 1.5rem', border: 'none', cursor: 'pointer',
                    background: activeTab === tab ? 'rgba(0,229,255,0.08)' : 'transparent',
                    color: activeTab === tab ? '#00e5ff' : 'rgba(0,229,255,0.35)',
                    fontSize: '0.65rem', letterSpacing: '0.15em',
                    borderBottom: activeTab === tab ? '2px solid #00e5ff' : '2px solid transparent',
                    transition: 'all 0.15s',
                  }}
                >
                  {tab === 'chat' ? '◈ ANALYSIS' : '⊞ DATA PREVIEW'}
                </button>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!parsed && (
            <div style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: '1.5rem', padding: '2rem',
            }}>
              <div style={{
                width: 120, height: 120, borderRadius: '50%',
                border: '1px solid rgba(0,229,255,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'radial-gradient(circle, rgba(0,229,255,0.05) 0%, transparent 70%)',
                fontSize: '3rem',
              }}>📊</div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: "'Bebas Neue'", fontSize: '2rem', color: '#00e5ff', letterSpacing: '0.1em' }}>
                  READY FOR DATA
                </div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(0,229,255,0.4)', marginTop: '0.5rem', lineHeight: 2 }}>
                  Upload a CSV or JSON file to trigger the full<br />
                  automated BI analysis pipeline
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 520 }}>
                {['Data Quality Audit', 'Statistical Analysis', 'Correlation Detection', 'Anomaly Flagging', 'Deep Insights', 'Strategic Recommendations'].map((f) => (
                  <div key={f} style={{
                    padding: '0.35rem 0.75rem',
                    border: '1px solid rgba(0,229,255,0.15)',
                    borderRadius: '20px', fontSize: '0.65rem',
                    color: 'rgba(0,229,255,0.5)', letterSpacing: '0.08em',
                  }}>
                    ✓ {f}
                  </div>
                ))}
              </div>
              <button
                onClick={() => fileRef.current.click()}
                style={{
                  padding: '0.75rem 2.5rem',
                  border: '1px solid rgba(0,229,255,0.4)',
                  borderRadius: '4px',
                  background: 'rgba(0,229,255,0.08)',
                  color: '#00e5ff', fontSize: '0.75rem',
                  cursor: 'pointer', letterSpacing: '0.2em',
                }}
              >
                ⬆ UPLOAD DATA FILE
              </button>
            </div>
          )}

          {/* Data preview tab */}
          {parsed && activeTab === 'data' && (
            <div style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
              <div style={{ fontSize: '0.65rem', color: 'rgba(0,229,255,0.4)', marginBottom: '0.8rem', letterSpacing: '0.1em' }}>
                SHOWING FIRST 50 ROWS OF {parsed.rows.length} · {parsed.headers.length} COLUMNS
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ borderCollapse: 'collapse', fontSize: '0.7rem', width: '100%' }}>
                  <thead>
                    <tr>
                      {parsed.headers.map((h) => (
                        <th key={h} style={{
                          padding: '0.5rem 0.8rem', textAlign: 'left',
                          borderBottom: '1px solid rgba(0,229,255,0.3)',
                          color: '#00e5ff', fontWeight: 600, letterSpacing: '0.08em',
                          whiteSpace: 'nowrap', background: 'rgba(0,229,255,0.05)',
                          position: 'sticky', top: 0,
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.rows.slice(0, 50).map((row, i) => (
                      <tr key={i} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(0,229,255,0.02)' }}>
                        {parsed.headers.map((h) => (
                          <td key={h} style={{
                            padding: '0.4rem 0.8rem',
                            borderBottom: '1px solid rgba(0,229,255,0.05)',
                            color: 'rgba(0,229,255,0.65)', whiteSpace: 'nowrap',
                            maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis',
                          }}>{row[h] ?? ''}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Chat / Analysis tab */}
          {parsed && activeTab === 'chat' && (
            <>
              <div
                ref={chatRef}
                style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
              >
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className="msg-in"
                    style={{
                      display: 'flex', gap: '0.8rem',
                      flexDirection: m.role === 'user' ? 'row-reverse' : 'row',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div style={{
                      width: 28, height: 28, borderRadius: '4px', flexShrink: 0,
                      border: `1px solid ${m.role === 'user' ? 'rgba(0,229,255,0.4)' : 'rgba(0,229,255,0.2)'}`,
                      background: m.role === 'user' ? 'rgba(0,229,255,0.12)' : 'rgba(0,229,255,0.05)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.75rem',
                    }}>
                      {m.role === 'user' ? '▲' : '⬡'}
                    </div>
                    <div style={{
                      maxWidth: '85%', padding: '1rem 1.2rem', borderRadius: '6px',
                      border: `1px solid ${m.role === 'user' ? 'rgba(0,229,255,0.2)' : 'rgba(0,229,255,0.1)'}`,
                      background: m.role === 'user' ? 'rgba(0,229,255,0.06)' : 'rgba(0,0,0,0.4)',
                    }}>
                      <MarkdownRenderer content={m.content} />
                    </div>
                  </div>
                ))}

                {/* Loading indicator */}
                {loading && (
                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '4px',
                      border: '1px solid rgba(0,229,255,0.2)',
                      background: 'rgba(0,229,255,0.05)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.75rem',
                    }}>⬡</div>
                    <div style={{
                      padding: '1rem 1.2rem', borderRadius: '6px',
                      border: '1px solid rgba(0,229,255,0.1)',
                      background: 'rgba(0,0,0,0.4)',
                      display: 'flex', gap: '0.5rem', alignItems: 'center',
                    }}>
                      {[0, 1, 2].map((d) => (
                        <div key={d} style={{
                          width: 6, height: 6, borderRadius: '50%',
                          background: '#00e5ff',
                          animation: `pulse 1.2s ${d * 0.3}s infinite`,
                        }} />
                      ))}
                      <span style={{ fontSize: '0.65rem', color: 'rgba(0,229,255,0.4)', marginLeft: '0.3rem', letterSpacing: '0.1em' }}>
                        ANALYZING...
                      </span>
                    </div>
                  </div>
                )}

                {error && (
                  <div style={{
                    padding: '0.75rem 1rem',
                    border: '1px solid rgba(255,80,80,0.3)',
                    borderRadius: '4px',
                    background: 'rgba(255,80,80,0.05)',
                    color: 'rgba(255,120,120,0.8)',
                    fontSize: '0.7rem',
                  }}>
                    ⚠ {error}
                  </div>
                )}
              </div>

              {/* Input bar */}
              <div style={{
                padding: '1rem 1.5rem',
                borderTop: '1px solid rgba(0,229,255,0.1)',
                background: 'rgba(0,0,0,0.4)',
                display: 'flex', gap: '0.75rem', alignItems: 'flex-end',
              }}>
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      sendMessage()
                    }
                  }}
                  placeholder="Ask anything about your data… (Enter to send, Shift+Enter for newline)"
                  rows={2}
                  style={{
                    flex: 1,
                    background: 'rgba(0,229,255,0.04)',
                    border: '1px solid rgba(0,229,255,0.15)',
                    borderRadius: '4px', padding: '0.75rem 1rem',
                    color: '#e0f7fa', fontSize: '0.8rem',
                    fontFamily: "'IBM Plex Mono', monospace",
                    resize: 'none', lineHeight: 1.6,
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  style={{
                    padding: '0.75rem 1.2rem',
                    border: '1px solid rgba(0,229,255,0.4)',
                    borderRadius: '4px',
                    background: loading ? 'transparent' : 'rgba(0,229,255,0.1)',
                    color: loading ? 'rgba(0,229,255,0.3)' : '#00e5ff',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: '1rem', minWidth: 48,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  {loading ? '◌' : '▶'}
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
