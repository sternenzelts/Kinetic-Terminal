import { useState } from 'react'

export interface ModelConfig {
    model: string
    temperature: number
    maxTokens: number
    systemInstruction: string
}

interface ConfigViewProps {
    config: ModelConfig
    onConfigChange: (config: ModelConfig) => void
}

const AVAILABLE_MODELS = [
    { id: 'gemini-3.0-flash', name: 'Gemini 3 Flash', desc: 'Next-generation ultra-fast model for advanced data analysis.' },
    { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash Lite', desc: 'Latest lightweight model, perfectly balanced for speed and efficiency.' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', desc: 'Fast, efficient, and cost-effective standard model.' },
    { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite', desc: 'Highly efficient, cost-effective model for routine data processing.' },
]

export default function ConfigView({ config, onConfigChange }: ConfigViewProps) {
    const [localConfig, setLocalConfig] = useState(config)

    const handleSave = () => {
        onConfigChange(localConfig)
    }

    return (
        <div className="max-w-4xl mx-auto px-8 py-10 w-full" style={{ color: '#e5e2e1' }}>
            <div className="mb-10">
                <h1 className="text-3xl font-bold tracking-tight mb-2 uppercase" style={{ fontFamily: 'Space Grotesk' }}>
                    SYSTEM_CONFIG
                </h1>
                <p style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                    Adjust the analytical engine and inference parameters
                </p>
            </div>

            <div className="space-y-10">
                {/* Model Selection */}
                <section>
                    <div className="flex items-center gap-2 mb-6 text-[#00FF41]">
                        <span className="material-symbols-outlined text-sm">neurology</span>
                        <h2 className="uppercase text-xs font-bold tracking-widest" style={{ fontFamily: 'JetBrains Mono' }}>
                            Model_Selection
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {AVAILABLE_MODELS.map((model) => (
                            <button
                                key={model.id}
                                onClick={() => setLocalConfig({ ...localConfig, model: model.id })}
                                className="p-4 text-left border transition-all relative group"
                                style={{
                                    background: localConfig.model === model.id ? 'rgba(0,255,65,0.03)' : '#131313',
                                    borderColor: localConfig.model === model.id ? '#00FF41' : 'rgba(229,226,225,0.1)',
                                }}
                            >
                                {localConfig.model === model.id && (
                                    <div className="absolute top-0 right-0 w-2 h-2 bg-[#00FF41]"></div>
                                )}
                                <div className="font-bold mb-1 uppercase text-sm" style={{ 
                                    fontFamily: 'Space Grotesk',
                                    color: localConfig.model === model.id ? '#00FF41' : '#e5e2e1'
                                }}>
                                    {model.name}
                                </div>
                                <div className="text-[10px] leading-relaxed opacity-40 group-hover:opacity-60 transition-opacity" style={{ fontFamily: 'JetBrains Mono' }}>
                                    {model.desc}
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                {/* Parameters */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div>
                        <div className="flex items-center gap-2 mb-6 text-[#00FF41]">
                            <span className="material-symbols-outlined text-sm">thermostat</span>
                            <h2 className="uppercase text-xs font-bold tracking-widest" style={{ fontFamily: 'JetBrains Mono' }}>
                                Inference_Tuning
                            </h2>
                        </div>
                        
                        <div className="space-y-8">
                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="text-[10px] uppercase opacity-40" style={{ fontFamily: 'JetBrains Mono' }}>Temperature</label>
                                    <span className="text-[10px] text-[#00FF41]" style={{ fontFamily: 'JetBrains Mono' }}>{localConfig.temperature}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="1" 
                                    step="0.1" 
                                    value={localConfig.temperature}
                                    onChange={(e) => setLocalConfig({ ...localConfig, temperature: parseFloat(e.target.value) })}
                                    className="w-full h-1 bg-[#1a1a1a] rounded-lg appearance-none cursor-pointer accent-[#00FF41]"
                                />
                                <div className="flex justify-between mt-1 text-[8px] opacity-20 uppercase" style={{ fontFamily: 'JetBrains Mono' }}>
                                    <span>Precise</span>
                                    <span>Creative</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center gap-2 mb-6 text-[#00FF41]">
                            <span className="material-symbols-outlined text-sm">toll</span>
                            <h2 className="uppercase text-xs font-bold tracking-widest" style={{ fontFamily: 'JetBrains Mono' }}>
                                Resource_Limits
                            </h2>
                        </div>
                        
                        <div>
                            <label className="block text-[10px] uppercase opacity-40 mb-2" style={{ fontFamily: 'JetBrains Mono' }}>Max Output Tokens</label>
                            <input 
                                type="number" 
                                value={localConfig.maxTokens}
                                onChange={(e) => setLocalConfig({ ...localConfig, maxTokens: parseInt(e.target.value) })}
                                className="w-full bg-[#131313] border border-white/10 p-3 text-sm focus:outline-none focus:border-[#00FF41] transition-colors"
                                style={{ fontFamily: 'JetBrains Mono' }}
                            />
                        </div>
                    </div>
                </section>

                {/* System Prompt (Read Only for now) */}
                <section>
                    <div className="flex items-center gap-2 mb-6 text-[#00FF41]">
                        <span className="material-symbols-outlined text-sm">terminal</span>
                        <h2 className="uppercase text-xs font-bold tracking-widest" style={{ fontFamily: 'JetBrains Mono' }}>
                            Core_System_Directives
                        </h2>
                    </div>
                    
                    <div className="p-4 bg-[#0E0E0E] border border-white/5 relative">
                        <div className="absolute top-2 right-4 flex gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-400 opacity-30"></div>
                            <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 opacity-30"></div>
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400 opacity-30"></div>
                        </div>
                        <textarea 
                            readOnly
                            value={localConfig.systemInstruction}
                            className="w-full h-32 bg-transparent text-[11px] leading-relaxed resize-none focus:outline-none"
                            style={{ fontFamily: 'JetBrains Mono', color: 'rgba(229,226,225,0.6)' }}
                        />
                    </div>
                </section>

                <div className="pt-6 flex justify-end">
                    <button
                        onClick={handleSave}
                        className="px-8 py-3 bg-[#00FF41] text-[#003907] font-bold uppercase text-xs transition-all active:scale-95 hover:brightness-110 shadow-[0_0_15px_rgba(0,255,65,0.2)]"
                        style={{ fontFamily: 'JetBrains Mono' }}
                    >
                        APPLY_SETTINGS
                    </button>
                </div>
            </div>
        </div>
    )
}
