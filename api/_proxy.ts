// Roda na Vercel: guarda a chave e repassa o IP do visitante.
export async function proxy(request: Request, route: 'info' | 'link'): Promise<Response> {
  const fail = (status: number, error: string, message: string) =>
    Response.json({ error, message }, { status })

  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  if (!origin || new URL(origin).host !== host) return fail(403, 'FORBIDDEN', 'Origem não permitida')

  const body = await request.text()
  if (body.length > 4096) return fail(413, 'BAD_REQUEST', 'Requisição inválida')

  const { API_URL, API_KEY } = process.env
  if (!API_URL || !API_KEY) return fail(500, 'INTERNAL', 'Servidor não configurado')

  try {
    const response = await fetch(`${API_URL}/v1/${route}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': API_KEY,
        'x-client-ip': request.headers.get('x-real-ip') ?? '',
      },
      body,
      signal: AbortSignal.timeout(55_000),
    })
    const headers = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' })
    const retry = response.headers.get('retry-after')
    if (retry) headers.set('retry-after', retry)
    return new Response(await response.text(), { status: response.status, headers })
  } catch {
    return fail(502, 'OFFLINE', 'O servidor não respondeu')
  }
}
