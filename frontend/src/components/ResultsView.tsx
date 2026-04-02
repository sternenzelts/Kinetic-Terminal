import { useState } from 'react'

export interface AnalysisResponse {
    session_id: string
    question: string
    result: string
    summary: string
    key_insight: string
    confidence: string
    confidence_reason: string
    chart_base64?: string
    chart_type: string
    steps: any[]
    final_code: string
    attempts: number
    success: boolean
}

interface ResultsViewProps {
    data: AnalysisResponse
    onNewAnalysis: () => void
}

export default function ResultsView({ data, onNewAnalysis }: ResultsViewProps) {
    const [copied, setCopied] = useState(false)

    const handleCopy = () => {
        navigator.clipboard.writeText(data.final_code)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC'

    // Generate a pseudo-random 4-digit ID for the RUN_ID based on session_id
    const runIdSegment = data.session_id.substring(0, 4).toUpperCase()
    const runIdNumber = Math.floor(Math.random() * 9000) + 1000

    return (
        <div className="max-w-6xl mx-auto px-8 py-10 w-full" style={{ color: '#e5e2e1' }}>

            {/* Top Header Row */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight mb-2 uppercase" style={{ fontFamily: 'Space Grotesk' }}>
                        RUN_ID: <span style={{ color: '#4285F4' }}>#{runIdSegment}-{runIdNumber}</span>
                    </h1>
                    <p style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 11, letterSpacing: '0.05em' }}>
                        COMPLETED_AT: {timestamp}
                    </p>
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={() => {
                            if (!data.chart_base64) return
                            const link = document.createElement('a')
                            link.href = `data:image/png;base64,${data.chart_base64}`
                            link.download = `analysis_${data.session_id}.png`
                            link.click()
                        }}
                        disabled={!data.chart_base64}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 transition-colors disabled:opacity-30"
                        style={{ border: '1px solid rgba(229,226,225,0.2)', fontFamily: 'JetBrains Mono', fontSize: 11 }}
                    >
                        <span className="material-symbols-outlined text-[16px]">download</span>
                        PNG
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 transition-colors" style={{ border: '1px solid rgba(229,226,225,0.2)', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                        <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
                        PDF_REPORT
                    </button>
                </div>
            </div>

            {/* Main Grid Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">

                {/* Left Column: Summary Card (White) */}
                <div className="lg:col-span-5 relative" style={{ background: '#ffffff', color: '#000000', padding: '32px' }}>
                    {/* Confidence Badge */}
                    <div className="absolute top-4 right-4 px-3 py-1 flex items-center gap-1 font-bold shadow-sm" style={{ background: '#00FF41', color: '#000000', fontSize: 10, fontFamily: 'JetBrains Mono' }}>
                        <span className="material-symbols-outlined text-[12px]">verified</span>
                        {data.confidence.toUpperCase()}_RELIABLE
                    </div>

                    <h2 className="text-2xl font-bold mb-4 uppercase" style={{ fontFamily: 'Space Grotesk', letterSpacing: '-0.02em' }}>
                        EXECUTIVE_SUMMARY
                    </h2>
                    <div style={{ height: '2px', background: '#000000', width: '100%', marginBottom: '24px' }}></div>

                    <p className="text-sm mb-6 leading-relaxed bg-white" style={{ fontFamily: 'Inter', color: '#1a1a1a' }}>
                        {data.summary}
                    </p>

                    <div className="mb-8">
                        <ul className="list-disc pl-5 space-y-2 text-sm" style={{ fontFamily: 'Inter', color: '#1a1a1a' }}>
                            <li><span className="font-semibold">Key Insight:</span> {data.key_insight}</li>
                            <li><span className="font-semibold">Reasoning Steps:</span> {data.steps.length} operation(s) standard</li>
                            <li><span className="font-semibold">Confidence Base:</span> {data.confidence_reason}</li>
                        </ul>
                    </div>

                    <div className="absolute bottom-6 left-8 italic" style={{ fontSize: 10, fontFamily: 'JetBrains Mono', color: '#666666' }}>
                        Generated by AGENT_CORE &nbsp;&nbsp;&nbsp; SIG_AUTH: 882x-01-AF
                    </div>
                </div>

                {/* Right Column: Visuals & Metrics */}
                <div className="lg:col-span-7 flex flex-col gap-6">

                    {/* Chart Container */}
                    <div className="flex-1 flex flex-col p-4 w-full h-[300px]" style={{ background: '#131313', border: '1px solid rgba(229,226,225,0.1)' }}>
                        <div className="flex justify-between items-center mb-4">
                            <span style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 10, letterSpacing: '0.1em' }}>
                                GENERATED_VISUALIZATION
                            </span>
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 bg-[#00FF41]"></div>
                                <div className="w-2.5 h-2.5 bg-blue-300"></div>
                            </div>
                        </div>

                        <div className="flex-1 w-full bg-[#0E0E0E] flex items-center justify-center overflow-hidden border border-white/5 relative">
                            {data.chart_base64 ? (
                                <img
                                    src={`data:image/png;base64,${data.chart_base64}`}
                                    className="max-h-full max-w-full object-contain filter invert hue-rotate-180 brightness-150 contrast-125"
                                    alt="Generated Chart"
                                />
                            ) : (
                                <div className="text-center">
                                    <span className="material-symbols-outlined text-4xl mb-2" style={{ color: 'rgba(229,226,225,0.1)' }}>
                                        analytics
                                    </span>
                                    <p style={{ color: 'rgba(229,226,225,0.3)', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                                        NO VISUALIZATION REQUIRED FOR THIS QUERY
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Metrics Row */}
                    <div className="grid grid-cols-2 gap-6 h-[100px]">
                        {/* Metric 1 */}
                        <div className="p-4 flex flex-col justify-center relative" style={{ background: '#1a1a1a' }}>
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#4285F4]"></div>
                            <span className="uppercase" style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 9, letterSpacing: '0.1em', marginBottom: 4 }}>
                                RAW_RESULT
                            </span>
                            <span className="font-bold text-3xl whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontFamily: 'Space Grotesk' }} title={data.result}>
                                {data.result || "N/A"}
                            </span>
                        </div>

                        {/* Metric 2 */}
                        <div className="p-4 flex flex-col justify-center relative" style={{ background: '#1a1a1a' }}>
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00FF41]"></div>
                            <span className="uppercase" style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 9, letterSpacing: '0.1em', marginBottom: 4 }}>
                                EXECUTION_ATTEMPTS
                            </span>
                            <span className="font-bold text-3xl" style={{ fontFamily: 'Space Grotesk' }}>
                                {data.attempts} <span className="text-sm text-gray-500 font-normal">cycles</span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
            {/* Reasoning Chain */}
            <div className="w-full mb-6" style={{ border: '1px solid rgba(59,75,55,0.2)' }}>
                <div className="flex items-center gap-3 px-4 py-3" style={{ background: '#1a1a1a', borderBottom: '1px solid rgba(59,75,55,0.2)' }}>
                    <span className="material-symbols-outlined text-sm" style={{ color: '#00FF41' }}>psychology</span>
                    <span style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 10, letterSpacing: '0.1em' }}>
                        REASONING_CHAIN — {data.steps.length} STEPS
                    </span>
                </div>
                <div className="p-4 space-y-3">
                    {data.steps.map((step: any, i: number) => (
                        <div
                            key={i}
                            className="flex items-start gap-4 p-3"
                            style={{
                                background: step.type === 'success' ? 'rgba(0,255,65,0.04)'
                                    : step.type === 'error' ? 'rgba(186,26,26,0.08)'
                                        : step.type === 'retry' ? 'rgba(255,180,0,0.06)'
                                            : '#131313',
                                borderLeft: `2px solid ${step.type === 'success' ? '#00FF41'
                                    : step.type === 'error' ? '#ba1a1a'
                                        : step.type === 'retry' ? '#ffb400'
                                            : step.type === 'fix' ? '#98cbff'
                                                : 'rgba(59,75,55,0.4)'
                                    }`
                            }}
                        >
                            <span
                                className="material-symbols-outlined text-sm shrink-0 mt-0.5"
                                style={{
                                    color: step.type === 'success' ? '#00FF41'
                                        : step.type === 'error' ? '#ba1a1a'
                                            : step.type === 'retry' ? '#ffb400'
                                                : step.type === 'fix' ? '#98cbff'
                                                    : '#b9ccb2'
                                }}
                            >
                                {step.icon}
                            </span>
                            <div className="flex-1 min-w-0">
                                <span style={{ color: '#00FF41', fontFamily: 'JetBrains Mono', fontSize: 10, letterSpacing: '0.08em' }}>
                                    {step.label}
                                </span>
                                <p style={{ color: 'rgba(229,226,225,0.6)', fontFamily: 'JetBrains Mono', fontSize: 11, marginTop: 2 }}>
                                    {step.message}
                                </p>
                            </div>
                            <span style={{ color: 'rgba(229,226,225,0.2)', fontFamily: 'JetBrains Mono', fontSize: 10 }}>
                                STEP_{step.step}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
            {/* Code Block Container */}
            <div className="w-full flex flex-col" style={{ background: '#0E0E0E', border: '1px solid rgba(229,226,225,0.1)' }}>
                {/* Title Bar */}
                <div className="flex justify-between items-center px-4 py-2" style={{ background: '#1a1a1a', borderBottom: '1px solid rgba(229,226,225,0.1)' }}>
                    <div className="flex items-center gap-4">
                        <span style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 10, letterSpacing: '0.1em' }}>
                            GENERATED_SCRIPT.PY
                        </span>
                        <div className="flex gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-gray-600"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-[#00FF41]"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-[#00FF41]"></div>
                        </div>
                    </div>
                    <button onClick={handleCopy} className="hover:text-white transition-colors" style={{ color: copied ? '#00FF41' : 'rgba(229,226,225,0.4)' }}>
                        <span className="material-symbols-outlined text-[16px]">
                            {copied ? 'check' : 'content_copy'}
                        </span>
                    </button>
                </div>

                {/* Code Content */}
                <div className="p-4 overflow-x-auto relative">
                    <pre style={{ margin: 0 }}>
                        <code style={{ fontFamily: 'JetBrains Mono', fontSize: 13, color: '#e5e2e1', lineHeight: '1.6' }}>
                            {/* Simple line numbering syntax highlight simulation */}
                            {data.final_code.split('\n').map((line, i) => (
                                <div key={i} className="flex">
                                    <span style={{ color: '#555555', userSelect: 'none', paddingRight: '16px', minWidth: '32px', textAlign: 'right' }}>
                                        {i + 1}
                                    </span>
                                    <span>
                                        {/* Basic syntax coloring simulation for Python */}
                                        {line.split(/(import|from|as|def|return|if|else|for|in|while|with|try|except)\b/g).map((part, idx) => {
                                            if (['import', 'from', 'as', 'def', 'return', 'if', 'else', 'for', 'in', 'while', 'with', 'try', 'except'].includes(part)) {
                                                return <span key={idx} style={{ color: '#4285F4' }}>{part}</span>
                                            }
                                            if (part.includes('#')) {
                                                const commentIndex = part.indexOf('#')
                                                return (
                                                    <span key={idx}>
                                                        {part.substring(0, commentIndex)}
                                                        <span style={{ color: '#6A9955' }}>{part.substring(commentIndex)}</span>
                                                    </span>
                                                )
                                            }
                                            if (part.match(/['"].*?['"]/)) {
                                                return <span key={idx} style={{ color: '#00FF41' }}>{part}</span>
                                            }
                                            return <span key={idx}>{part}</span>
                                        })}
                                    </span>
                                </div>
                            ))}
                        </code>
                    </pre>
                </div>
            </div>

            <div className="mt-8 flex justify-center">
                <button
                    onClick={onNewAnalysis}
                    className="px-8 py-3 font-bold uppercase text-sm transition-all active:scale-95 hover:bg-white/5"
                    style={{
                        border: '1px solid #00FF41',
                        color: '#00FF41',
                        fontFamily: 'JetBrains Mono',
                    }}
                >
                    RUN_ANOTHER_QUERY
                </button>
            </div>

        </div>
    )
}
