const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000'

async function parseError(response) {
  const text = await response.text()
  return text || `${response.status} ${response.statusText}`
}

export async function compareFiles(payload) {
  const isFormData = payload instanceof FormData
  const response = await fetch(`${API_BASE}/compare`, {
    method: 'POST',
    headers: isFormData ? undefined : { 'Content-Type': 'application/json' },
    body: isFormData ? payload : JSON.stringify(payload),
  })

  if (!response.ok) {
    const error = await parseError(response)
    throw new Error(error || 'Серверная ошибка')
  }

  return response.json()
}

export async function fetchComparisons() {
  const response = await fetch(`${API_BASE}/comparisons`)
  if (!response.ok) {
    const error = await parseError(response)
    throw new Error(error || 'Не удалось загрузить историю')
  }
  return response.json()
}
