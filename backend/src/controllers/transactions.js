import Transaction from '../models/Transaction.js'

export async function listTransactions(req, res) {
  const rows = await Transaction.find().sort({ date: -1, createdAt: -1, _id: -1 })
  res.json(rows)
}

export async function createTransaction(req, res) {
  try {
    const created = await Transaction.create(req.transaction)
    res.status(201).json(created)
  } catch (error) {
    if (error.code !== 11000) throw error
    const saved = await Transaction.findById(req.transaction._id)
    if (saved && Object.keys(req.transaction).every(key => saved[key] === req.transaction[key])) {
      return res.json(saved)
    }
    res.status(409).json({ error: 'This entry was already saved with different values. Reload to review it.' })
  }
}

export async function updateTransaction(req, res) {
  const updated = await Transaction.findByIdAndUpdate(req.params.id, req.transaction, {
    new: true, runValidators: true
  })
  if (!updated) return res.status(404).json({ error: 'Transaction no longer exists.' })
  res.json(updated)
}

export async function deleteTransaction(req, res) {
  const deleted = await Transaction.findByIdAndDelete(req.params.id)
  if (!deleted) return res.status(404).json({ error: 'Transaction no longer exists.' })
  res.sendStatus(204)
}
