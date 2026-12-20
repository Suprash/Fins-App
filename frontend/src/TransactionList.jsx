import React, { useState } from 'react'
import { money } from './ledger.js'

const pageSize = 5
const emptyFilters = { query: '', type: '', account: '', category: '' }
const signs = { expense: '−', income: '+', transfer: '↔' }

export default function TransactionList({ transactions, accounts, busy, onEdit, onDelete }) {
  const [filters, setFilters] = useState(emptyFilters)
  const [page, setPage] = useState(1)
  const categories = transactions.map(item => item.category)

  function options(values, selected) {
    const names = [...new Set([...values, selected])].filter(Boolean).sort()
    return names.map(name => <option key={name}>{name}</option>)
  }

  function updateFilters(values) {
    setFilters(values)
    setPage(1)
  }

  function changeFilter(event) {
    const { name, value } = event.target
    updateFilters({ ...filters, [name]: value })
  }

  const query = filters.query.trim().toLowerCase()
  const matches = transactions.filter(item => {
    if (filters.type && item.type !== filters.type) return false
    if (filters.account && item.account !== filters.account && item.destination !== filters.account) return false
    if (filters.category && item.category !== filters.category) return false
    const fields = [item.merchant, item.category, item.account, item.destination, item.note]
    return !query || fields.some(field => field?.toLowerCase().includes(query))
  })

  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize))
  const current = Math.min(page, pageCount)
  const start = (current - 1) * pageSize
  const rows = matches.slice(start, start + pageSize)

  return <section className="history" aria-label="Transaction history">
    <div className="history-title">
      <h2>Transactions</h2>
      <button className="reset" onClick={() => updateFilters(emptyFilters)}>Reset</button>
    </div>
    <input type="search" name="query" aria-label="Search transactions" placeholder="Search transactions"
      value={filters.query} onChange={changeFilter} />
    <div className="filters">
      <select aria-label="Type" name="type" value={filters.type} onChange={changeFilter}>
        <option value="">All types</option>
        <option value="expense">Expense</option>
        <option value="income">Income</option>
        <option value="transfer">Transfer</option>
      </select>
      <select aria-label="Account" name="account" value={filters.account} onChange={changeFilter}>
        <option value="">All accounts</option>
        {options(accounts, filters.account)}
      </select>
      <select aria-label="Category" name="category" value={filters.category} onChange={changeFilter}>
        <option value="">All categories</option>
        {options(categories, filters.category)}
      </select>
    </div>
    <p className="count" role="status">
      {!transactions.length ? 'Your first saved transaction will appear here.'
        : !matches.length ? 'No matches. Try a different search or reset the filters.'
        : 'Showing ' + (start + 1) + '–' + (start + rows.length) + ' of ' + matches.length}
    </p>
    <ul>{rows.map(item =>
      <li key={item._id}>
        <div className="row">
          <strong>{item.type === 'transfer' ? item.account + ' → ' + item.destination : item.category}</strong>
          <b className={item.type}>{signs[item.type]} {money(item.paisa)}</b>
        </div>
        <small>{[item.date, item.type !== 'transfer' && item.account, item.merchant].filter(Boolean).join(' · ')}</small>
        {item.note && <p>{item.note}</p>}
        <div className="actions">
          <button disabled={busy} onClick={() => onEdit(item)}>Edit</button>
          <button disabled={busy} className="expense" onClick={() => onDelete(item)}>Delete</button>
        </div>
      </li>
    )}</ul>
    {pageCount > 1 && <nav aria-label="Transaction pages">
      <button disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
      <span>Page {current} of {pageCount}</span>
      <button disabled={current === pageCount} onClick={() => setPage(current + 1)}>Next</button>
    </nav>}
  </section>
}
