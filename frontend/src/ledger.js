const formatter = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function money(paisa) {
  return 'Rs ' + formatter.format(paisa / 100)
}

export function getTotals(transactions) {
  let income = 0
  let expenses = 0
  const accounts = new Map()

  function changeBalance(name, amount) {
    const previous = accounts.get(name) || 0
    accounts.set(name, previous + amount)
  }

  for (const item of transactions) {
    if (item.type === 'income') {
      income += item.paisa
      changeBalance(item.account, item.paisa)
    } else if (item.type === 'expense') {
      expenses += item.paisa
      changeBalance(item.account, -item.paisa)
    } else {
      changeBalance(item.account, -item.paisa)
      changeBalance(item.destination, item.paisa)
    }
  }
  return { income, expenses, accounts }
}