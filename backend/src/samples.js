import Transaction from './models/Transaction.js'

export async function addSamples() {
  if (Transaction.db.name !== 'khata_lite_demo' || await Transaction.exists({})) return
  const entries = [
    ['income', 20000, 'Bank', 'Salary', 'Office'],
    ['transfer', 5000, 'Bank', '', '', 'Cash'],
    ['expense', 850, 'Cash', 'Groceries', 'Market'],
    ['expense', 120, 'Cash', 'Transport', 'Bus'],
    ['transfer', 1500, 'Bank', '', '', 'eSewa'],
    ['expense', 300, 'eSewa', 'Mobile', 'Top up'],
    ['expense', 250, 'Cash', 'Food', 'Corner Cafe'],
    ['income', 2000, 'Bank', 'Freelance', 'Photo editing'],
    ['expense', 450, 'eSewa', 'Transport', 'Taxi'],
    ['expense', 150, 'Cash', 'Food', 'Tea Shop'],
    ['expense', 980, 'Bank', 'Books', 'Bookstore']
  ]

  const rows = entries.map(([type, rupees, account, category, merchant, destination = ''], i) => ({
    type, paisa: rupees * 100, account, category, merchant, destination, note: '',
    date: '2026-01-' + String(i + 1).padStart(2, '0')
  }))
  await Transaction.insertMany(rows)
}
