import React, { useEffect, useState } from 'react'
import TransactionForm from './TransactionForm.jsx'
import TransactionList from './TransactionList.jsx'
import { getTotals, money } from './ledger.js'
import { request } from './api.js'

export default function App() {
  const [transactions, setTransactions] = useState([])
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [ready, setReady] = useState(false)
  const { income, expenses, accounts } = getTotals(transactions)

  async function load() {
    setNotice('')
    setBusy(true)
    setError('')
    try {
      const rows = await request('GET')
      setTransactions(rows)
      setReady(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3500)
    return () => clearTimeout(timer)
  }, [notice])

  async function save(transaction) {
    setNotice('')
    setBusy(true)
    setError('')
    try {
      const saved = editing
        ? await request('PUT', '/' + editing._id, transaction)
        : await request('POST', '', transaction)
      const others = transactions.filter(item => item._id !== saved._id)
      const updated = [saved, ...others]
      updated.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      setTransactions(updated)
      setNotice(editing ? 'Transaction updated.' : 'Transaction saved.')
      setEditing(null)
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setBusy(false)
    }
  }

  async function remove(item) {
    if (!window.confirm('Delete this ' + item.type + ' of ' + money(item.paisa) + '?')) return
    setNotice('')
    setBusy(true)
    setError('')
    try {
      await request('DELETE', '/' + item._id)
      setTransactions(transactions.filter(row => row._id !== item._id))
      setNotice('Transaction deleted.')
      if (editing?._id === item._id) setEditing(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function edit(item) {
    setNotice('')
    setEditing(item)
    window.scrollTo(0, 0)
  }

  return <main>
    <header>
      <h1>Khata <span>Lite</span></h1>
      {import.meta.env.MODE === 'demo' && <small>Demo · Sample data</small>}
    </header>
    {notice && <p className="notice" role="status">{notice}</p>}
    {error && <p role="alert">{error} <button disabled={busy} onClick={load}>Reload ledger</button></p>}
    {!ready && busy && <p role="status">Loading transactions…</p>}
    {ready && <div className="layout">
      <TransactionForm key={editing?._id || 'new'} editing={editing} onSave={save} busy={busy}
        onCancel={() => setEditing(null)} accounts={[...accounts.keys()]} />

      <section className="ledger">
        <h2>Balance</h2>
        <strong className="balance">{money(income - expenses)}</strong>
        <div className="row income">Income <b>{money(income)}</b></div>
        <div className="row expense">Expenses <b>{money(expenses)}</b></div>
        {[...accounts].map(([name, value]) =>
          <div className="row" key={name}>{name} <b>{money(value)}</b></div>
        )}

        <TransactionList transactions={transactions} accounts={[...accounts.keys()]}
          busy={busy} onEdit={edit} onDelete={remove} />
      </section>
    </div>}
  </main>
}
