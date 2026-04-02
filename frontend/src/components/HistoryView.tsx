import type { AnalysisResponse } from './ResultsView'

interface HistoryViewProps {
    history: AnalysisResponse[]
    onReopen: (result: AnalysisResponse) => void
    onClear: () => void
}

export default function HistoryView({ history, onReopen, onClear }: HistoryViewProps) {
    if (history.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full mt-32 text-center">
                <span
                    className="material-symbols-outlined text-5xl mb-4"
                    style={{ color: 'rgba(229,226,225,0.1)' }}
                >
                    history
                </span>
                <h2
                    className="text-lg font-bold uppercase mb-2"
                    style={{ fontFamily: 'Space Grotesk', color: 'rgba(229,226,225,0.2)' }}
                >
                    NO_HISTORY_YET
                </h2>
                <p style={{ color: 'rgba(229,226,225,0.3)', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                    Run an analysis to populate the archive
                </p>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto px-8 py-12">

            {/* Header */}
            <div className="flex items-end justify-between mb-10">
                <div>
                    <h1
                        className="text-3xl font-bold tracking-tight mb-2"
                        style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}
                    >
                        ANALYSIS_HISTORY
                    </h1>
                    <p style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                        {history.length} session(s) archived
                    </p>
                </div>
                <button
                    onClick={onClear}
                    className="flex items-center gap-2 px-4 py-2 transition-all hover:opacity-80"
                    style={{
                        border: '1px solid rgba(186,26,26,0.4)',
                        color: '#ffb4ab',
                        fontFamily: 'JetBrains Mono',
                        fontSize: 11,
                    }}
                >
                    <span className="material-symbols-outlined text-sm">delete_sweep</span>
                    CLEAR_ALL
                </button>
            </div>

            {/* Timeline */}
            <div className="space-y-4">
                {[...history].reverse().map((item, i) => (
                    <div
                        key={i}
                        className="relative p-5 transition-all hover:brightness-110"
                        style={{
                            background: '#131313',
                            border: '1px solid rgba(59,75,55,0.2)',
                            borderLeft: `3px solid ${item.success ? '#00FF41' : '#ba1a1a'}`,
                        }}
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                {/* Question */}
                                <p
                                    className="font-bold mb-2 truncate"
                                    style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1', fontSize: 15 }}
                                >
                                    {item.question}
                                </p>

                                {/* Summary */}
                                <p
                                    className="mb-3 line-clamp-2"
                                    style={{ color: 'rgba(229,226,225,0.5)', fontFamily: 'JetBrains Mono', fontSize: 11, lineHeight: 1.6 }}
                                >
                                    {item.summary}
                                </p>

                                {/* Tags */}
                                <div className="flex items-center gap-3 flex-wrap">
                                    <span
                                        className="px-2 py-0.5 text-xs"
                                        style={{
                                            background: item.success ? 'rgba(0,255,65,0.08)' : 'rgba(186,26,26,0.08)',
                                            border: `1px solid ${item.success ? 'rgba(0,255,65,0.2)' : 'rgba(186,26,26,0.2)'}`,
                                            color: item.success ? '#00FF41' : '#ffb4ab',
                                            fontFamily: 'JetBrains Mono',
                                        }}
                                    >
                                        {item.success ? 'SUCCESS' : 'FAILED'}
                                    </span>
                                    <span
                                        className="px-2 py-0.5 text-xs"
                                        style={{
                                            background: 'rgba(152,203,255,0.06)',
                                            border: '1px solid rgba(152,203,255,0.15)',
                                            color: '#98cbff',
                                            fontFamily: 'JetBrains Mono',
                                        }}
                                    >
                                        {item.chart_type.toUpperCase()}_CHART
                                    </span>
                                    <span
                                        className="px-2 py-0.5 text-xs"
                                        style={{
                                            background: 'rgba(59,75,55,0.2)',
                                            border: '1px solid rgba(59,75,55,0.3)',
                                            color: '#b9ccb2',
                                            fontFamily: 'JetBrains Mono',
                                        }}
                                    >
                                        {item.attempts} ATTEMPT(S)
                                    </span>
                                    <span
                                        className="px-2 py-0.5 text-xs"
                                        style={{
                                            background: 'rgba(59,75,55,0.2)',
                                            border: '1px solid rgba(59,75,55,0.3)',
                                            color: '#b9ccb2',
                                            fontFamily: 'JetBrains Mono',
                                        }}
                                    >
                                        {item.confidence.toUpperCase()}_CONFIDENCE
                                    </span>
                                </div>
                            </div>

                            {/* Chart thumbnail + actions */}
                            <div className="flex flex-col items-end gap-3 shrink-0">
                                {item.chart_base64 && (
                                    <div
                                        className="w-24 h-16 overflow-hidden"
                                        style={{ border: '1px solid rgba(59,75,55,0.3)' }}
                                    >
                                        <img
                                            src={`data:image/png;base64,${item.chart_base64}`}
                                            className="w-full h-full object-cover"
                                            alt="chart thumbnail"
                                        />
                                    </div>
                                )}
                                <button
                                    onClick={() => onReopen(item)}
                                    className="flex items-center gap-1 px-3 py-1 transition-all hover:opacity-80"
                                    style={{
                                        border: '1px solid rgba(0,255,65,0.3)',
                                        color: '#00FF41',
                                        fontFamily: 'JetBrains Mono',
                                        fontSize: 10,
                                    }}
                                >
                                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                                    REOPEN
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}