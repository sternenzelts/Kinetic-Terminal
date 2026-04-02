import { useState, useRef, useEffect } from 'react'
import type { AnalysisResponse } from './ResultsView'
import type { ModelConfig } from './ConfigView'

interface SchemaColumn {
    name: string
    type: string
    null_count: number
    sample_values: unknown[]
}

interface Schema {
    session_id: string
    filename: string
    rows: number
    cols: number
    columns: SchemaColumn[]
    numeric_stats: Record<string, unknown>
    preview_rows?: Record<string, unknown>[]
    suggested_queries?: string[]
}

interface UploadViewProps {
    schema: Schema | null
    onSchemaChange: (schema: Schema | null) => void
    onAnalysisComplete: (result: AnalysisResponse) => void
    onAnalysisStart?: (question: string) => void
    onAnalysisError?: () => void
    setIsThinking: (thinking: boolean) => void
    modelConfig: ModelConfig
}

function SuggestionsHandler({ schema, modelConfig, onSuggestionsUpdate }: { 
    schema: Schema | null, 
    modelConfig: ModelConfig, 
    onSuggestionsUpdate: (suggestions: string[]) => void 
}) {
    useEffect(() => {
        if (!schema || (schema.suggested_queries && schema.suggested_queries.length > 0)) return

        const fetchSuggestions = async () => {
            try {
                const formData = new FormData()
                formData.append('session_id', schema.session_id)
                formData.append('model_name', modelConfig.model)
                formData.append('temperature', modelConfig.temperature.toString())

                const res = await fetch('http://localhost:8000/suggestions', {
                    method: 'POST',
                    body: formData,
                })
                const data = await res.json()
                if (res.ok && data.suggestions) {
                    onSuggestionsUpdate(data.suggestions)
                }
            } catch (err) {
                console.error("Failed to fetch suggestions:", err)
            }
        }

        fetchSuggestions()
    }, [schema, modelConfig, onSuggestionsUpdate])

    return null
}

export default function UploadView({ 
    schema, 
    onSchemaChange, 
    onAnalysisComplete, 
    onAnalysisStart, 
    onAnalysisError, 
    setIsThinking, 
    modelConfig 
}: UploadViewProps) {
    const [isDragging, setIsDragging] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [question, setQuestion] = useState('')
    const [error, setError] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFile = async (file: File) => {
        if (!file.name.endsWith('.csv')) {
            setError('Only CSV files are supported')
            return
        }

        setIsUploading(true)
        setError(null)

        const formData = new FormData()
        formData.append('file', file)

        try {
            const res = await fetch('http://localhost:8000/upload', {
                method: 'POST',
                body: formData,
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.detail)
            onSchemaChange(data)
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Upload failed'
            setError(message)
        } finally {
            setIsUploading(false)
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        const file = e.dataTransfer.files[0]
        if (file) handleFile(file)
    }

    const handleAnalyze = async () => {
        if (!schema || !question.trim()) return

        setIsAnalyzing(true)
        setIsThinking(true)
        setError(null)
        onAnalysisStart?.(question)

        try {
            const formData = new FormData()
            formData.append('session_id', schema.session_id)
            formData.append('question', question)
            formData.append('model_name', modelConfig.model)
            formData.append('temperature', modelConfig.temperature.toString())

            const res = await fetch('http://localhost:8000/analyze', {
                method: 'POST',
                body: formData,
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.detail)

            onAnalysisComplete(data)
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Analysis failed'
            setError(message)
            onAnalysisError?.()
        } finally {
            setIsAnalyzing(false)
            setIsThinking(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto px-8 py-12">

            {/* Header */}
            <div className="mb-10">
                <h1
                    className="text-3xl font-bold tracking-tight mb-2"
                    style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}
                >
                    DATA_ANALYSIS_AGENT
                </h1>
                <p style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 12 }}>
                    Upload a CSV — ask anything — agent writes and executes the code
                </p>
            </div>

            {/* Upload Zone */}
            {!schema && (
                <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center cursor-pointer transition-all mb-8"
                    style={{
                        border: `2px dashed ${isDragging ? '#00FF41' : 'rgba(59,75,55,0.4)'}`,
                        background: isDragging ? 'rgba(0,255,65,0.03)' : '#131313',
                        padding: '60px 40px',
                        minHeight: 200,
                    }}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    />
                    {isUploading ? (
                        <div className="flex flex-col items-center gap-4">
                            <span
                                className="material-symbols-outlined animate-spin text-5xl"
                                style={{ color: '#00FF41' }}
                            >
                                data_usage
                            </span>
                            <span style={{ color: '#00FF41', fontFamily: 'JetBrains Mono', fontSize: 12 }}>
                                INGESTING_DATASET...
                            </span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-4">
                            <span
                                className="material-symbols-outlined text-5xl"
                                style={{ color: 'rgba(0,255,65,0.4)' }}
                            >
                                upload_file
                            </span>
                            <div className="text-center">
                                <p style={{ color: '#e5e2e1', fontFamily: 'Space Grotesk', fontWeight: 600 }}>
                                    DROP CSV HERE
                                </p>
                                <p style={{ color: 'rgba(229,226,225,0.4)', fontFamily: 'JetBrains Mono', fontSize: 11, marginTop: 4 }}>
                                    or click to browse
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Error */}
            {error && (
                <div
                    className="mb-6 p-4 flex items-center gap-3"
                    style={{ background: 'rgba(186,26,26,0.1)', borderLeft: '3px solid #ba1a1a' }}
                >
                    <span className="material-symbols-outlined" style={{ color: '#ba1a1a' }}>error</span>
                    <span style={{ color: '#ffb4ab', fontFamily: 'JetBrains Mono', fontSize: 12 }}>{error}</span>
                </div>
            )}

            {/* Dynamic Suggestions Fetcher */}
            <SuggestionsHandler 
                schema={schema} 
                modelConfig={modelConfig} 
                onSuggestionsUpdate={(suggestions) => {
                    if (schema) onSchemaChange({ ...schema, suggested_queries: suggestions })
                }} 
            />

            {/* Schema Preview */}
            {schema && (
                <div className="mb-8">
                    <div
                        className="flex items-center justify-between p-4 mb-4"
                        style={{ background: '#1C1B1B', borderLeft: '3px solid #00FF41' }}
                    >
                        <div>
                            <p style={{ color: '#00FF41', fontFamily: 'JetBrains Mono', fontSize: 11, marginBottom: 4 }}>
                                DATASET_LOADED
                            </p>
                            <p style={{ color: '#e5e2e1', fontFamily: 'Space Grotesk', fontWeight: 600 }}>
                                {schema.filename}
                            </p>
                            <p style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 11, marginTop: 2 }}>
                                {schema.rows} rows × {schema.cols} columns
                            </p>
                        </div>
                        <button
                            onClick={() => onSchemaChange(null)}
                            style={{ color: 'rgba(229,226,225,0.4)', fontFamily: 'JetBrains Mono', fontSize: 11 }}
                        >
                            CHANGE_FILE
                        </button>
                    </div>

                    {/* Data Preview */}
                    <div
                        className="p-4 mb-6 overflow-x-auto"
                        style={{ background: '#131313', border: '1px solid rgba(59,75,55,0.2)' }}
                    >
                        <p style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 10, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                            Data Preview
                        </p>
                        {schema.preview_rows && schema.preview_rows.length > 0 ? (
                            <table className="w-full text-left border-collapse whitespace-nowrap">
                                <thead>
                                    <tr>
                                        {schema.columns.map((col, i) => (
                                            <th key={i} className="px-4 py-2 font-normal" style={{ color: '#00FF41', fontFamily: 'JetBrains Mono', fontSize: 11, borderBottom: '1px solid rgba(59,75,55,0.3)' }}>
                                                {col.name}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {schema.preview_rows.map((row, rowIndex) => (
                                        <tr key={rowIndex} style={{ transition: 'background 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                                            {schema.columns.map((col, colIndex) => (
                                                <td key={colIndex} className="px-4 py-2" style={{ color: 'rgba(229,226,225,0.7)', fontFamily: 'JetBrains Mono', fontSize: 11, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                    {String(row[col.name] ?? '')}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p style={{ color: 'rgba(229,226,225,0.5)', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                                No preview data available.
                            </p>
                        )}
                    </div>

                    {/* Question Input */}
                    <div>
                        <p style={{ color: '#b9ccb2', fontFamily: 'JetBrains Mono', fontSize: 10, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                            Query
                        </p>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                                placeholder="e.g. what is the most common lead source?"
                                className="flex-1 px-4 py-3 outline-none"
                                style={{
                                    background: '#1C1B1B',
                                    border: '1px solid rgba(59,75,55,0.3)',
                                    color: '#e5e2e1',
                                    fontFamily: 'JetBrains Mono',
                                    fontSize: 13,
                                }}
                            />
                            <button
                                onClick={handleAnalyze}
                                disabled={!question.trim() || isAnalyzing}
                                className="px-8 py-3 font-bold uppercase text-sm transition-all active:scale-95 disabled:opacity-40"
                                style={{
                                    background: '#00FF41',
                                    color: '#003907',
                                    fontFamily: 'JetBrains Mono',
                                }}
                            >
                                {isAnalyzing ? 'RUNNING...' : 'RUN_AGENT'}
                            </button>
                        </div>

                        {/* Sample questions */}
                        <div className="flex flex-wrap gap-2 mt-4">
                            {(schema.suggested_queries || [
                                'what is the most common lead source?',
                                'show deal stage distribution',
                                'who are the top 5 lead owners?',
                                'what is the conversion rate by source?',
                            ]).map((q, i) => (
                                <button
                                    key={i}
                                    onClick={() => setQuestion(q)}
                                    className="px-3 py-1 text-xs transition-all hover:opacity-80"
                                    style={{
                                        border: '1px solid rgba(59,75,55,0.3)',
                                        color: 'rgba(229,226,225,0.5)',
                                        fontFamily: 'JetBrains Mono',
                                        background: 'transparent',
                                    }}
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}