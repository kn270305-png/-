import { useEffect, useState } from 'react'
import { compareFiles, fetchComparisons } from './api'

const textTypes = [
  'text/plain',
  'application/json',
  'application/javascript',
  'text/markdown',
  'text/html',
  'text/css',
  'text/csv',
]

function App() {
  const [fileA, setFileA] = useState(null)
  const [fileB, setFileB] = useState(null)
  const [fileAName, setFileAName] = useState('fileA.txt')
  const [fileBName, setFileBName] = useState('fileB.txt')
  const [contentA, setContentA] = useState('')
  const [contentB, setContentB] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [error, setError] = useState(null)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    try {
      const list = await fetchComparisons()
      setHistory(list)
    } catch (err) {
      setError('Не удалось загрузить историю: ' + (err.message || 'Ошибка сети'))
    }
  }

  const readTextFile = (file, setter, nameSetter) => {
    const reader = new FileReader()
    reader.onload = () => {
      setter(reader.result || '')
      nameSetter(file.name)
    }
    reader.onerror = () => {
      setError(`Не удалось прочитать файл ${file.name}`)
    }
    reader.readAsText(file)
  }

  const readFileContent = (file, setter, nameSetter) => {
    if (textTypes.includes(file.type) || file.name.match(/\.(txt|json|md|js|jsx|ts|tsx|html|css|csv)$/i)) {
      readTextFile(file, setter, nameSetter)
    } else {
      setter('')
      nameSetter(file.name)
    }
  }

  const handleFileAChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setFileA(file)
    readFileContent(file, setContentA, setFileAName)
  }

  const handleFileBChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setFileB(file)
    readFileContent(file, setContentB, setFileBName)
  }

  const handleCompare = async () => {
    setError(null)
    setStatus('')
    if (!fileA && !contentA.trim()) {
      setError('Загрузите файл A или вставьте его содержимое.')
      return
    }
    if (!fileB && !contentB.trim()) {
      setError('Загрузите файл B или вставьте его содержимое.')
      return
    }

    setLoading(true)
    setStatus('Сравниваю файлы...')
    try {
      const formData = new FormData()
      if (fileA) {
        formData.append('file_a', fileA)
        formData.append('file_a_name', fileA.name)
      } else {
        formData.append('file_a_name', fileAName)
      }
      if (fileB) {
        formData.append('file_b', fileB)
        formData.append('file_b_name', fileB.name)
      } else {
        formData.append('file_b_name', fileBName)
      }
      if (contentA.trim()) {
        formData.append('content_a', contentA)
      }
      if (contentB.trim()) {
        formData.append('content_b', contentB)
      }

      const response = await compareFiles(formData)
      setResult(response)
      await loadHistory()
      setStatus('Сравнение выполнено')
    } catch (err) {
      setError(err.message || 'Ошибка при сравнении')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">diff·ai</div>
          <p>История сравнений</p>
        </div>
        <div className="sidebar-copy">Последние сравнения сохраняются автоматически.</div>
        <div className="history-list">
          {history.length === 0 ? (
            <div className="history-empty">История пока пуста. Выполните сравнение, чтобы увидеть записи.</div>
          ) : (
            history.map((item) => (
              <article key={item.id} className="history-card">
                <div>
                  <strong>{item.file_a_name}</strong>
                  <span>→</span>
                  <strong>{item.file_b_name}</strong>
                </div>
                <div className="history-footer">
                  <span>{new Date(item.created_at).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</span>
                  <strong>{(item.similarity_score * 100).toFixed(0)}%</strong>
                </div>
              </article>
            ))
          )}
        </div>
        <button className="sidebar-button" onClick={loadHistory}>Обновить историю</button>
      </aside>

      <main className="workspace">
        <section className="hero-card">
          <div>
            <p className="eyebrow">React + FastAPI</p>
            <h1>Сравнение файлов в современном интерфейсе</h1>
            <p className="hero-description">
              Загружайте документы, смотрите быстрый результат и получайте дифф сразу в браузере.
            </p>
          </div>
          <div className="hero-meta-card">
            <span>Стек</span>
            <strong>React · Vite · FastAPI</strong>
          </div>
        </section>

        <section className="grid-board">
          <div className="file-panels">
            <div className="file-panel card">
              <div className="panel-head">
                <span>Файл A</span>
                <strong>{fileAName}</strong>
              </div>
              <label className="file-picker">
                Выбрать файл
                <input type="file" accept=".txt,.py,.json,.md,.csv,.js,.jsx,.ts,.tsx,.html,.css,.docx,.doc" onChange={handleFileAChange} />
              </label>
              <label className="field-label">
                Имя файла
                <input value={fileAName} onChange={(e) => setFileAName(e.target.value)} placeholder="fileA.txt" />
              </label>
              <label className="field-label">
                Содержимое файла A
                <textarea value={contentA} onChange={(e) => setContentA(e.target.value)} placeholder="Вставьте текст или выберите файл" />
              </label>
            </div>

            <div className="file-panel card">
              <div className="panel-head">
                <span>Файл B</span>
                <strong>{fileBName}</strong>
              </div>
              <label className="file-picker">
                Выбрать файл
                <input type="file" accept=".txt,.py,.json,.md,.csv,.js,.jsx,.ts,.tsx,.html,.css,.docx,.doc" onChange={handleFileBChange} />
              </label>
              <label className="field-label">
                Имя файла
                <input value={fileBName} onChange={(e) => setFileBName(e.target.value)} placeholder="fileB.txt" />
              </label>
              <label className="field-label">
                Содержимое файла B
                <textarea value={contentB} onChange={(e) => setContentB(e.target.value)} placeholder="Вставьте текст или выберите файл" />
              </label>
            </div>
          </div>

          <div className="action-panel card">
            <div className="status-card">
              <div className="status-badge">Готово к запуску</div>
              <h2>Отправьте файлы на сравнение</h2>
              <p>Загружайте документы, а бэкенд FastAPI рассчитает схожесть и покажет дифф.</p>
              <div className="gauge-wrapper">
                <div className="gauge-ring">
                  <div className="gauge-fill" style={{ '--fill': result ? result.similarity_score : 0 }} />
                </div>
                <div className="gauge-text">
                  <span>Схожесть</span>
                  <strong>{result ? `${(result.similarity_score * 100).toFixed(1)}%` : '—'}</strong>
                </div>
              </div>
              <button className="primary" onClick={handleCompare} disabled={loading}>
                {loading ? 'Сравниваю...' : 'Начать сравнение'}
              </button>
              <p className="hint">Отправляется на `POST /compare`. Поддерживается .docx и любые текстовые форматы.</p>
            </div>
            {status && <div className="toast info">{status}</div>}
            {error && <div className="toast error">{error}</div>}
          </div>
        </section>

        {result && (
          <section className="result-panel card">
            <div className="result-top">
              <div>
                <span className="result-label">Дифф</span>
                <h2>Визуальный результат сравнения</h2>
              </div>
              <div className="metric-card">
                <span>Схожесть</span>
                <strong>{(result.similarity_score * 100).toFixed(1)}%</strong>
              </div>
            </div>
            <div className="diff-viewer">
              <pre>{result.diff_text || 'Различий не найдено'}</pre>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
