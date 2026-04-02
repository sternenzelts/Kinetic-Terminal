interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
  onNewSession: () => void
  sessionId: string | null
}

export default function Sidebar({ activeTab, onTabChange, onNewSession, sessionId }: SidebarProps) {
  const navItems = [
    { id: 'analysis', label: 'Current Run', icon: 'play_arrow' },
    { id: 'history', label: 'History', icon: 'history' },
    { id: 'reports', label: 'Reports', icon: 'analytics' },
    { id: 'config', label: 'Model Config', icon: 'settings_input_component' },
  ]

  return (
    <aside className="fixed left-0 top-0 h-full w-64 z-40 flex flex-col pt-20 pb-6"
      style={{ background: '#0E0E0E', borderRight: '1px solid rgba(59,75,55,0.1)' }}>

      {/* Logo area */}
      <div className="px-6 mb-8">
        <div className="flex items-center gap-3 mb-1">
          <span style={{ color: '#00FF41', fontFamily: 'JetBrains Mono', fontWeight: 900 }}>
            STERNENZELT
          </span>
          <span style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 10 }}>
            v2.4.0
          </span>
        </div>
        {sessionId && (
          <div style={{ color: 'rgba(229,226,225,0.4)', fontFamily: 'JetBrains Mono', fontSize: 10, marginTop: 4 }}>
            SESSION_ID: {sessionId.substring(0, 12)}
          </div>
        )}
        <button
          onClick={onNewSession}
          className="w-full mt-4 py-2 font-bold uppercase text-xs transition-all active:scale-95"
          style={{
            background: '#00FF41',
            color: '#003907',
            fontFamily: 'JetBrains Mono',
          }}
        >
          NEW_SESSION
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className="flex items-center gap-4 px-6 py-3 w-full text-left uppercase text-xs transition-all duration-150"
            style={{
              fontFamily: 'JetBrains Mono',
              background: activeTab === item.id ? '#1C1B1B' : 'transparent',
              color: activeTab === item.id ? '#00FF41' : 'rgba(229,226,225,0.4)',
              borderRight: activeTab === item.id ? '2px solid #00FF41' : '2px solid transparent',
            }}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto px-6 space-y-4 pt-4" style={{ borderTop: '1px solid rgba(59,75,55,0.1)' }}>
        <button
          className="flex items-center gap-3 py-2 w-full uppercase text-left transition-colors"
          style={{ color: 'rgba(229,226,225,0.4)', fontFamily: 'JetBrains Mono', fontSize: 10 }}
        >
          <span className="material-symbols-outlined text-sm">terminal</span>
          System Logs
        </button>
        <button
          className="flex items-center gap-3 py-2 w-full uppercase text-left transition-colors"
          style={{ color: 'rgba(229,226,225,0.4)', fontFamily: 'JetBrains Mono', fontSize: 10 }}
        >
          <span className="material-symbols-outlined text-sm">analytics</span>
          Diagnostics
        </button>
      </div>
    </aside>
  )
}
