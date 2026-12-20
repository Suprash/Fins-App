const endpoint = '/api/transactions'

export async function request(method, path = '', transaction) {
  let response
  try {
    response = await fetch(endpoint + path, {
      method,
      headers: transaction ? { 'Content-Type': 'application/json' } : {},
      body: JSON.stringify(transaction)
    })
  } catch {
    throw new Error('Cannot reach Khata Lite. Check the local server and try again.')
  }
  if (response.status === 204) return
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Check that the Express server is running.')
  }
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result
}
