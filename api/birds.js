import process from 'node:process'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')

    return res.status(405).json({
      error: 'Método no permitido.',
    })
  }

  const apiKey = process.env.XENO_CANTO_API_KEY

  if (!apiKey) {
    return res.status(500).json({
      error: 'La API Key no está configurada.',
    })
  }

  const requestedPage = Number(req.query.page || 1)

  const page =
    Number.isInteger(requestedPage) &&
    requestedPage > 0
      ? requestedPage
      : 1

  try {
    const params = new URLSearchParams({
      query: 'cnt:guatemala grp:birds',
      key: apiKey,
      page: String(page),
    })

    const response = await fetch(
      `https://xeno-canto.org/api/3/recordings?${params.toString()}`,
      {
        signal: AbortSignal.timeout(15000),
      }
    )

    if (!response.ok) {
      return res.status(502).json({
        error: 'No fue posible consultar Xeno-canto.',
      })
    }

    const data = await response.json()

    res.setHeader(
      'Cache-Control',
      'public, s-maxage=300, stale-while-revalidate=600'
    )

    return res.status(200).json(data)

  } catch {
    return res.status(502).json({
      error: 'Error de comunicación con Xeno-canto.',
    })
  }
}