import type { AnalysisResponse } from './ResultsView'

interface ReportsViewProps {
    history: AnalysisResponse[]
}

export default function ReportsView({ history }: ReportsViewProps) {
    // Only show successful queries in the final report
    const successfulAnalyses = history.filter(item => item.success)

    if (successfulAnalyses.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full mt-32 text-center">
                <span
                    className="material-symbols-outlined text-5xl mb-4"
                    style={{ color: 'rgba(229,226,225,0.1)' }}
                >
                    topic
                </span>
                <h2
                    className="text-lg font-bold uppercase mb-2"
                    style={{ fontFamily: 'Space Grotesk', color: 'rgba(229,226,225,0.2)' }}
                >
                    NO_REPORTS_AVAILABLE
                </h2>
                <p style={{ color: 'rgba(229,226,225,0.3)', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                    Run a successful analysis to generate a consolidated report
                </p>
            </div>
        )
    }

    return (
        <div className="max-w-6xl mx-auto px-8 py-12">
            {/* Header */}
            <div className="mb-10 flex justify-between items-end">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="material-symbols-outlined text-3xl" style={{ color: '#4285F4' }}>analytics</span>
                        <h1
                            className="text-3xl font-bold tracking-tight uppercase"
                            style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}
                        >
                            SESSION_REPORT
                        </h1>
                    </div>
                    <p style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                        Consolidated insights from {successfulAnalyses.length} queries
                    </p>
                </div>
                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 px-6 py-3 transition-colors hover:bg-white/5 print:hidden"
                    style={{ border: '1px solid #4285F4', color: '#4285F4', fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 'bold' }}
                >
                    <span className="material-symbols-outlined text-[18px]">print</span>
                    PRINT_REPORT
                </button>
            </div>

            <div className="space-y-8">
                {successfulAnalyses.map((item, i) => (
                    <div key={i} className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 break-inside-avoid bg-[#131313] print:bg-transparent print:border-gray-300" style={{ border: '1px solid rgba(59,75,55,0.2)' }}>
                        
                        {/* Summary & Insights */}
                        <div className="lg:col-span-5 flex flex-col justify-between">
                            <div>
                                <span style={{ color: '#00FF41', fontFamily: 'JetBrains Mono', fontSize: 10, letterSpacing: '0.1em' }}>
                                    QUERY_0{i + 1}
                                </span>
                                <h3 className="text-xl font-bold mt-2 mb-4 text-[#e5e2e1] print:text-black" style={{ fontFamily: 'Space Grotesk' }}>
                                    {item.question}
                                </h3>
                                <p className="text-sm mb-4 leading-relaxed text-[rgba(229,226,225,0.7)] print:text-black" style={{ fontFamily: 'Inter' }}>
                                    {item.summary}
                                </p>
                            </div>
                            <div className="p-3" style={{ background: 'rgba(66, 133, 244, 0.05)', borderLeft: '2px solid #4285F4' }}>
                                <span className="block mb-1 font-bold" style={{ color: '#4285F4', fontFamily: 'JetBrains Mono', fontSize: 9, letterSpacing: '0.1em' }}>KEY INSIGHT</span>
                                <p style={{ color: '#e5e2e1', fontSize: 12, fontFamily: 'Inter' }}>{item.key_insight}</p>
                            </div>
                        </div>

                        {/* Visual or Raw Result */}
                        <div className="lg:col-span-7 flex flex-col p-4 bg-[#0E0E0E] print:bg-transparent print:border-gray-300" style={{ border: '1px solid rgba(229,226,225,0.05)' }}>
                            <div className="flex justify-between items-center mb-4">
                                <span style={{ color: 'rgba(229,226,225,0.4)', fontFamily: 'JetBrains Mono', fontSize: 10, letterSpacing: '0.1em' }}>
                                    {item.chart_base64 ? 'VISUALIZATION' : 'RAW_RESULT'}
                                </span>
                                <div className="flex gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-gray-600"></div>
                                    <div className="w-2 h-2 rounded-full bg-[#00FF41]"></div>
                                </div>
                            </div>
                            
                            <div className="flex-1 w-full flex items-center justify-center relative min-h-[250px] print:min-h-0">
                                {item.chart_base64 ? (
                                    <img
                                        src={`data:image/png;base64,${item.chart_base64}`}
                                        className="max-h-[300px] max-w-full object-contain filter invert hue-rotate-180 brightness-150 contrast-125"
                                        alt="Chart for query"
                                    />
                                ) : (
                                    <div className="w-full h-full p-6 flex items-center justify-center overflow-hidden print:overflow-visible">
                                        <pre 
                                            className="text-[#00FF41] print:text-black w-full max-h-[250px] print:max-h-none overflow-auto print:overflow-visible whitespace-pre-wrap leading-relaxed print:whitespace-pre-wrap" 
                                            style={{ fontFamily: 'JetBrains Mono', fontSize: 13, margin: 0 }}
                                        >
                                            {item.result || "N/A"}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
