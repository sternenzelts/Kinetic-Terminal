interface ThinkingViewProps {
    question: string
    progress: number
}

export default function ThinkingView({ question, progress }: ThinkingViewProps) {
    const steps = [
        { label: 'SCHEMA_ANALYSIS', message: 'Reading dataset structure and column types', done: progress > 10 },
        { label: 'CODE_GENERATION', message: 'Writing Pandas code to answer your question', done: progress > 30 },
        { label: 'SANDBOX_EXECUTION', message: 'Executing code in isolated environment', done: progress > 60 },
        { label: 'REPORT_GENERATION', message: 'Generating executive summary and insights', done: progress > 85 },
    ]

    return (
        <div className="max-w-4xl mx-auto px-8 py-12">

            {/* Header */}
            <div className="mb-10">
                <h1
                    className="text-3xl font-bold tracking-tight mb-2"
                    style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}
                >
                    AGENT_THINKING_VIEW
                </h1>
                <p style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                    Current Task: {question}
                </p>
            </div>

            {/* Progress Bar */}
            <div className="mb-10">
                <div className="flex justify-between items-end mb-3">
                    <span style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        Logical Completion
                    </span>
                    <span style={{ color: '#00FF41', fontFamily: 'Space Grotesk', fontSize: 20, fontWeight: 700 }}>
                        {progress}%
                    </span>
                </div>
                <div className="w-full h-1 relative overflow-hidden" style={{ background: '#1a1a1a' }}>
                    <div
                        className="absolute top-0 left-0 h-full transition-all duration-500"
                        style={{ width: `${progress}%`, background: '#00FF41' }}
                    />
                    <div
                        className="absolute top-0 h-full w-20 blur-md -skew-x-12 animate-pulse"
                        style={{ left: `${progress - 5}%`, background: 'rgba(255,255,255,0.15)' }}
                    />
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8">
                {/* Left: Reasoning steps */}
                <div className="col-span-5 space-y-4">
                    <h3 style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}
                        className="flex items-center gap-2 mb-4">
                        <span className="material-symbols-outlined text-sm">psychology</span>
                        Reasoning Chain
                    </h3>

                    {steps.map((step, i) => (
                        <div key={i} className="relative pl-8" style={{ borderLeft: '1px solid rgba(59,75,55,0.3)' }}>
                            {/* Step number */}
                            <div
                                className="absolute -left-[9px] top-3 w-4 h-4 flex items-center justify-center"
                                style={{
                                    background: step.done ? '#00FF41' : '#1a1a1a',
                                    border: `1px solid ${step.done ? '#00FF41' : 'rgba(59,75,55,0.4)'}`,
                                }}
                            >
                                <span style={{ fontSize: 8, fontFamily: 'JetBrains Mono', color: step.done ? '#003907' : '#b9ccb2' }}>
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                            </div>

                            <div
                                className="p-3"
                                style={{
                                    background: !step.done && i === steps.findIndex(s => !s.done) ? '#1C1B1B' : 'transparent',
                                    borderLeft: `2px solid ${step.done ? '#00FF41' : !step.done && i === steps.findIndex(s => !s.done) ? 'rgba(0,255,65,0.3)' : 'transparent'}`,
                                }}
                            >
                                <p style={{ color: step.done ? '#00FF41' : 'rgba(229,226,225,0.5)', fontFamily: 'JetBrains Mono', fontSize: 10, fontWeight: 700 }}>
                                    {step.label}
                                    {!step.done && i === steps.findIndex(s => !s.done) && (
                                        <span className="animate-pulse ml-2">EXECUTING...</span>
                                    )}
                                </p>
                                <p style={{ color: 'rgba(229,226,225,0.4)', fontFamily: 'JetBrains Mono', fontSize: 11, marginTop: 4 }}>
                                    {step.message}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Right: Skeleton placeholders */}
                <div className="col-span-7 space-y-4">
                    {/* Status indicators */}
                    <div className="flex gap-4 p-3" style={{ background: '#131313', border: '1px solid rgba(59,75,55,0.2)' }}>
                        {['Writing code', 'Executing', 'Done'].map((label, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-2"
                                style={{ opacity: progress > i * 33 ? 1 : 0.3 }}
                            >
                                <span
                                    className="material-symbols-outlined text-lg"
                                    style={{ color: progress > (i + 1) * 33 ? '#00FF41' : '#b9ccb2' }}
                                >
                                    {i === 0 ? 'edit_note' : i === 1 ? 'data_usage' : 'check_circle'}
                                </span>
                                <span style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 10, textTransform: 'uppercase' }}>
                                    {label}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Skeleton lines */}
                    <div className="space-y-3 opacity-30">
                        {[0.75, 0.85, 0.65, 0.9, 0.55].map((w, i) => (
                            <div
                                key={i}
                                className="h-3 rounded-none animate-pulse"
                                style={{ width: `${w * 100}%`, background: '#1a1a1a' }}
                            />
                        ))}
                    </div>

                    {/* Ghost citation blocks */}
                    <div className="flex gap-4 pt-4 opacity-20">
                        {[1, 2].map((_, i) => (
                            <div key={i} className="flex-1 h-24" style={{ background: '#131313', border: '1px solid rgba(59,75,55,0.2)' }} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}