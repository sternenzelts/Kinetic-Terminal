import { useState, useRef } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import UploadView from './components/UploadView'
import ResultsView from './components/ResultsView'
import ThinkingView from './components/ThinkingView'
import HistoryView from './components/HistoryView'
import ReportsView from './components/ReportsView'
import ConfigView from './components/ConfigView'
import type { ModelConfig } from './components/ConfigView'
import TerminalLog from './components/TerminalLog'
import type { AnalysisResponse } from './components/ResultsView'

interface Schema {
  session_id: string
  filename: string
  rows: number
  cols: number
  columns: { name: string; type: string; null_count: number; sample_values: unknown[] }[]
  numeric_stats: Record<string, unknown>
  preview_rows?: Record<string, unknown>[]
  suggested_queries?: string[]
}

function App() {
  const [activeTab, setActiveTab] = useState('analysis')
  const [schema, setSchema] = useState<Schema | null>(null)
  const [isThinking, setIsThinking] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null)
  const [history, setHistory] = useState<AnalysisResponse[]>([])
  const [currentQuestion, setCurrentQuestion] = useState('')
  const [progress, setProgress] = useState(0)
  const [modelConfig, setModelConfig] = useState<ModelConfig>({
    model: 'gemini-2.5-flash',
    temperature: 0.1,
    maxTokens: 2048,
    systemInstruction: "You are a professional data analysis agent. Your primary job is to write accurate Python code to process CSV data and explain findings clearly. You prioritize correctness above all else, ensuring that charts and statistics align perfectly with the raw data provided."
  })
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null)

  const startProgress = () => {
    setProgress(0)
    progressInterval.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          if (progressInterval.current) clearInterval(progressInterval.current)
          return 90
        }
        return prev + Math.random() * 8
      })
    }, 800)
  }

  const stopProgress = () => {
    if (progressInterval.current) clearInterval(progressInterval.current)
    setProgress(100)
  }

  const handleAnalysisStart = (question: string) => {
    setCurrentQuestion(question)
    setIsThinking(true)
    setActiveTab('thinking')
    startProgress()
  }

  const handleAnalysisComplete = (result: AnalysisResponse) => {
    stopProgress()
    setAnalysisResult(result)
    setHistory(prev => [...prev, result])   // save to history
    setIsThinking(false)
    setActiveTab('results')
  }

  const handleThinkingError = () => {
    stopProgress()
    setIsThinking(false)
    setActiveTab('analysis')
  }

  return (
    <div style={{ background: '#131313', minHeight: '100vh', color: '#e5e2e1' }}>
      <div className="print:hidden">
        <TopBar
          isThinking={isThinking}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>
      <div className="print:hidden">
        <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNewSession={() => {
          setSchema(null)
          setAnalysisResult(null)
          setHistory([])
          setActiveTab('analysis')
        }}
        sessionId={schema?.session_id ?? null}
        />
      </div>
      <main className="ml-64 print:ml-0 pt-16 print:pt-0 pb-10 min-h-screen bg-[#0E0E0E] print:bg-white print:text-black">
        {activeTab === 'analysis' && (
          <UploadView
            schema={schema}
            onSchemaChange={setSchema}
            onAnalysisComplete={handleAnalysisComplete}
            onAnalysisStart={handleAnalysisStart}
            onAnalysisError={handleThinkingError}
            setIsThinking={setIsThinking}
            modelConfig={modelConfig}
          />
        )}
        {activeTab === 'thinking' && (
          <ThinkingView
            question={currentQuestion}
            progress={Math.round(progress)}
          />
        )}
        {activeTab === 'results' && analysisResult && (
          <ResultsView
            data={analysisResult}
            onNewAnalysis={() => {
              setAnalysisResult(null)
              setActiveTab('analysis')
            }}
          />
        )}
        {activeTab === 'history' && (
          <HistoryView
            history={history}
            onReopen={(result) => {
              setAnalysisResult(result)
              setActiveTab('results')
            }}
            onClear={() => setHistory([])}
          />
        )}
        {activeTab === 'reports' && (
          <ReportsView history={history} />
        )}
        {activeTab === 'config' && (
          <ConfigView 
            config={modelConfig} 
            onConfigChange={(newConfig) => {
              setModelConfig(newConfig)
              setActiveTab('analysis')
            }} 
          />
        )}
        {(activeTab === 'results') && !analysisResult && (
          <div className="p-8 text-center mt-20 flex flex-col items-center gap-4">
            <span
              className="material-symbols-outlined text-4xl"
              style={{ color: 'rgba(229,226,225,0.1)' }}
            >
              inventory_2
            </span>
            <p style={{ color: 'rgba(229,226,225,0.4)', fontFamily: 'JetBrains Mono', fontSize: 12 }}>
              NO_DATA_AVAILABLE. RUN_ANALYSIS_FIRST.
            </p>
          </div>
        )}
      </main>

      {/* Bottom terminal log */}
      <div className="print:hidden">
        <TerminalLog history={history} isThinking={isThinking} />
      </div>
    </div>
  )
}

export default App