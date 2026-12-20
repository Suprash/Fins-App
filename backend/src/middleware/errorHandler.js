export function errorHandler(error, req, res, next) {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' })
  if (error.status === 413) return res.status(413).json({ error: 'Transaction too large.' })
  if (error.name === 'ValidationError') return res.status(400).json({ error: 'Check transaction fields.' })
  console.error(error.name, error.message)
  res.status(500).json({ error: 'Could not complete the request. Check the API terminal.' })
}