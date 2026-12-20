import React, { useState } from 'react'

function today() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kathmandu' })
}

export default function TransactionForm({ editing, onSave, onCancel, accounts, busy }) {
  const [type, setType] = useState(editing?.type || 'expense')
  const [error, setError] = useState('')
  const [id, setId] = useState(() => crypto.randomUUID())
  const transfer = type === 'transfer'

  function accountName(value) {
    const name = value.trim()
    return accounts.find(account => account.toLowerCase() === name.toLowerCase()) || name
  }

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    const account = accountName(data.account)
    const destination = transfer ? accountName(data.destination) : ''
    const category = transfer ? '' : data.category.trim()

    if (!account || (transfer && !destination)) return setError('Enter an account name.')
    if (transfer && account.toLowerCase() === destination.toLowerCase()) {
      return setError('Choose two different accounts.')
    }
    if (!transfer && !category) return setError('Enter a category.')

    const saved = await onSave({
      _id: editing?._id || id,
      type,
      paisa: Math.round(Number(data.amount) * 100),
      account,
      destination,
      category,
      merchant: data.merchant.trim(),
      note: data.note.trim(),
      date: data.date
    })
    setError('')
    if (!saved) return
    setId(crypto.randomUUID())
    form.reset()
  }

  return <form onSubmit={submit} onChange={() => setError('')}>
    <fieldset disabled={busy}>
    <h2>{editing ? 'Edit transaction' : 'Quick Add'}</h2>
    <div className="types" role="group" aria-label="Transaction type">
      {['expense', 'income', 'transfer'].map(choice =>
        <button key={choice} type="button" className={choice} aria-pressed={type === choice}
          onClick={() => { setType(choice); setError('') }}>{choice}</button>
      )}
    </div>
    <label className="amount">Amount
      <input name="amount" type="number" inputMode="decimal" required min="0.01" max="999999999.99"
        step="0.01" placeholder="Rs 0.00" defaultValue={editing ? editing.paisa / 100 : ''} />
    </label>
    <datalist id="accounts">{accounts.map(name => <option value={name} key={name} />)}</datalist>
    <label>{transfer ? 'From' : 'Account'}
      <input name="account" required list="accounts" maxLength="60" defaultValue={editing?.account || 'Cash'} />
    </label>
    {transfer ?
      <label key="to">To
        <input name="destination" required list="accounts" maxLength="60" placeholder="eSewa" defaultValue={editing?.destination} />
      </label> :
      <label key="category">Category
        <input name="category" required maxLength="60" placeholder={type === 'expense' ? 'Groceries' : 'Salary'} defaultValue={editing?.category} />
      </label>
    }
    <label>Date<input name="date" type="date" required defaultValue={editing?.date || today()} /></label>
    <details open={Boolean(editing?.merchant || editing?.note)}>
      <summary>Merchant and note</summary>
      <label>Merchant<input name="merchant" placeholder="Kata bata liyeko?" maxLength="100" defaultValue={editing?.merchant} /></label>
      <label>Note<textarea name="note" rows="2" placeholder="How would you like to remember this transaction?" maxLength="300" defaultValue={editing?.note} /></label>
    </details>
    {error && <p role="alert">{error}</p>}
    <button className="save">{editing ? 'Save changes' : 'Save'}</button>
    {editing && <button type="button" onClick={onCancel}>Cancel</button>}
    </fieldset>
  </form>
}