import { useState } from 'react'
import type { AnalysisResponse } from './ResultsView'

interface TerminalLogProps {
    history: AnalysisResponse[]
    isThinking: boolean
}

export default function TerminalLog({ history, isThinking }: TerminalLogProps) {
    const [isOpen, setIsOpen] = useState(false)

    const logs = history.flatMap(h => [
        `[SYS] Session: ${h.session_id}`,
        `[QRY] ${h.question}`,
        `[RES] ${h.result}`,
        `[STA] Success: ${h.success} | Attempts: ${h.attempts} | Confidence: ${h.confidence}`,
        `---`,
    ])

    return (
        <div
            className="fixed bottom-0 left-64 right-0 z-50 transition-all duration-300"
            style={{ height: isOpen ? 200 : 40 }}
        >
            {/* Toggle bar */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full h-10 flex items-center justify-center gap-2 transition-colors"
                style={{
                    background: '#0A0A0A',
                    borderTop: '1px solid rgba(59,75,55,0.15)',
                }}
            >
                <span
                    className="material-symbols-outlined text-sm"
                    style={{ color: '#00FF41', animation: isThinking ? 'pulse 1s infinite' : 'none' }}
                >
                    keyboard_arrow_up
                </span>
                <span style={{ color: '#00FF41', fontFamily: 'JetBrains Mono', fontSize: 10, fontWeight: 700 }}>
                    TERMINAL_LOG
                </span>
                {isThinking && (
                    <span
                        className="w-1.5 h-1.5 rounded-full animate-pulse"
                        style={{ background: '#00FF41', boxShadow: '0 0 6px #00FF41' }}
                    />
                )}
            </button>

            {/* Log content */}
            {isOpen && (
                <div
                    className="h-40 overflow-y-auto p-4 space-y-1"
                    style={{ background: '#0A0A0A', borderTop: '1px solid rgba(59,75,55,0.1)' }}
                >
                    {logs.length === 0 ? (
                        <p style={{ color: 'rgba(229,226,225,0.2)', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                            {'>'} Awaiting first analysis run...
                        </p>
                    ) : (
                        logs.map((log, i) => (
                            <p
                                key={i}
                                style={{
                                    fontFamily: 'JetBrains Mono',
                                    fontSize: 11,
                                    color: log.startsWith('[SYS]') ? '#98cbff'
                                        : log.startsWith('[QRY]') ? '#00FF41'
                                            : log.startsWith('[RES]') ? '#e5e2e1'
                                                : log.startsWith('[STA]') ? '#b9ccb2'
                                                    : 'rgba(59,75,55,0.4)',
                                }}
                            >
                                {log}
                            </p>
                        ))
                    )}
                    {isThinking && (
                        <p
                            className="animate-pulse"
                            style={{ color: '#00FF41', fontFamily: 'JetBrains Mono', fontSize: 11 }}
                        >
                            {'>'} Agent processing...
                        </p>
                    )}
                </div>
            )}
        </div>
    )
}