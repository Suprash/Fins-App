const limits = { account: 60, destination: 60, category: 60, merchant: 100, note: 300 }

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function validateTransaction(req, res, next) {
  const body = req.body
  function reject(message) {
    return res.status(400).json({ error: message })
  }

  if (!body || !['income', 'expense', 'transfer'].includes(body.type)) {
    return reject('Choose income, expense or transfer.')
  }
  if (!Number.isInteger(body.paisa) || body.paisa < 1 || body.paisa > 99999999999) {
    return reject('Enter a positive amount up to Rs 999,999,999.99.')
  }
  if (!validDate(body.date)) return reject('Enter a valid calendar date.')

  const data = { type: body.type, paisa: body.paisa, date: body.date }
  for (const [field, limit] of Object.entries(limits)) {
    const value = body[field] ?? ''
    if (typeof value !== 'string' || value.trim().length > limit) {
      return reject('Check ' + field + '. Use up to ' + limit + ' characters.')
    }
    data[field] = value.trim()
  }
  if (!data.account) return reject('Enter an account.')
  if (data.type === 'transfer') {
    if (!data.destination || data.destination.toLowerCase() === data.account.toLowerCase()) {
      return reject('Choose two different accounts.')
    }
    data.category = ''
  } else {
    if (!data.category) return reject('Enter a category.')
    data.destination = ''
  }

  if (req.method === 'POST' && body._id !== undefined) {
    if (typeof body._id !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(body._id)) {
      return reject('Invalid transaction ID.')
    }
    data._id = body._id
  }
  req.transaction = data
  next()
}