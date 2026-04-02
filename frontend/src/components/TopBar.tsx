interface TopBarProps {
    isThinking: boolean
    activeTab: string
    onTabChange: (tab: string) => void
}

export default function TopBar({ isThinking, activeTab, onTabChange }: TopBarProps) {
    return (
        <header
            className="fixed top-0 w-full z-50 flex justify-between items-center px-6 h-16"
            style={{ background: '#131313' }}
        >
            {/* Left */}
            <div className="flex items-center gap-8">
                <span
                    className="text-xl font-bold tracking-tighter"
                    style={{ color: '#00FF41', fontFamily: 'Space Grotesk' }}
                >
                    KINETIC_TERMINAL
                </span>

                <nav className="hidden md:flex gap-6 items-center">
                    {[
                        { label: 'ANALYSIS', tab: 'analysis' },
                        { label: 'RESULTS', tab: 'results' },
                        { label: 'REPORTS', tab: 'reports' },
                    ].map((item) => (
                        <button
                            key={item.tab}
                            onClick={() => onTabChange(item.tab)}
                            className="uppercase text-sm tracking-widest transition-colors pb-1"
                            style={{
                                fontFamily: 'Space Grotesk',
                                color: activeTab === item.tab ? '#00FF41' : 'rgba(229,226,225,0.6)',
                                borderBottom: activeTab === item.tab ? '2px solid #00FF41' : '2px solid transparent',
                            }}
                        >
                            {item.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Right */}
            <div className="flex items-center gap-4">
                {/* Status pill */}
                <div
                    className="flex items-center gap-2 px-3 py-1"
                    style={{
                        background: '#1C1B1B',
                        border: '1px solid rgba(59,75,55,0.2)',
                    }}
                >
                    <span
                        className="w-2 h-2 rounded-full"
                        style={{
                            background: '#00FF41',
                            boxShadow: isThinking ? '0 0 8px #00FF41' : 'none',
                            animation: isThinking ? 'pulse 1s infinite' : 'none',
                        }}
                    />
                    <span
                        style={{
                            fontFamily: 'JetBrains Mono',
                            fontSize: 10,
                            color: '#00FF41',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                        }}
                    >
                        {isThinking ? 'Thinking...' : 'Ready'}
                    </span>
                </div>

                <div className="flex gap-3" style={{ color: '#00FF41' }}>
                    <span className="material-symbols-outlined cursor-pointer hover:scale-110 transition-transform">
                        settings
                    </span>
                    <span className="material-symbols-outlined cursor-pointer hover:scale-110 transition-transform">
                        help
                    </span>
                </div>
            </div>
        </header>
    )
}