const DOWNLOAD_URL = import.meta.env.VITE_DOWNLOAD_URL ?? 'http://localhost:4444'

export interface MediaInfo {
  platform: string
  title: string
  author: string | null
  duration: number | null
  thumbnail: string | null
}

export class ApiError extends Error {
  constructor(message: string, readonly retryAfter = 0) {
    super(message)
  }
}

async function check(response: Response): Promise<Response> {
  if (response.ok) return response
  const body = await response.json().catch(() => null)
  throw new ApiError(
    body?.message ?? 'Algo deu errado do outro lado',
    Number(response.headers.get('retry-after')) || (response.status === 429 ? 60 : 0),
  )
}

async function post<T>(path: string, body: object, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
  return (await check(response)).json()
}

export const getInfo = (url: string, signal: AbortSignal) => post<MediaInfo>('/api/info', { url }, signal)

/** progress: null enquanto o servidor prepara; 0 a 100 durante a transferência. */
export async function downloadVideo(
  url: string,
  quality: number,
  onProgress: (progress: number | null) => void,
  signal: AbortSignal,
) {
  onProgress(null)
  const { path } = await post<{ path: string }>('/api/link', { url, quality }, signal)
  const response = await check(await fetch(DOWNLOAD_URL + path, { signal }))

  const total = Number(response.headers.get('content-length'))
  const reader = response.body!.getReader()
  const chunks: BlobPart[] = []
  let received = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    received += value.length
    if (total) onProgress(Math.min(100, Math.round((received / total) * 100)))
  }

  const href = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }))
  const anchor = document.createElement('a')
  anchor.href = href
  anchor.download = `psyfetch-${Date.now()}.mp4`
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(href), 10_000)
}
