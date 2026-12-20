# Khata Lite · From Quick Add to MongoDB

Imagine you recorded Rs 1,000 of income in Cash. You spend Rs 200 on lunch, click **Save**, and see Rs 800. Then you refresh the page.

**Where does the Rs 800 come from after a refresh?** Keep that question in mind as you follow the lunch entry through the app. The links open the actual source files.

## 1. Start with the screen

A React component is a JavaScript function that describes part of the screen. The HTML-like syntax it returns is called JSX. Khata Lite has three custom components. The rest of the screen is made of ordinary HTML elements inside them.

```
App
├── Heading, loading message and error message
├── TransactionForm
│   ├── Expense / Income / Transfer
│   ├── Amount, account and category or destination
│   ├── Date, merchant and note
│   └── Save, or Save changes and Cancel
└── Ledger section
    ├── Balance, income and expenses
    ├── Balances by account
    └── TransactionList with search, filters, pages, Edit and Delete
```

[frontend/index.html](frontend/index.html) gives React an empty element called `root`. [main.jsx](frontend/src/main.jsx) finds that element, imports the styles and renders `<App />` inside it. [style.css](frontend/src/style.css) puts the form and ledger side by side, stacks them on narrow screens and gives expenses, income and transfers their red, green and orange colors.

### App owns the saved list

Open [App.jsx](frontend/src/App.jsx). Start at `return <main>` to see what the user sees. Then scroll up to the six `useState` lines. **State** is information a component remembers between renders. Calling a setter such as `setTransactions` tells React to render again with the new value.

| State | What it remembers |
| --- | --- |
| `transactions` | The browser's copy of the saved entries. Both the list and the balance use it. |
| `editing` | The selected entry, or `null` when you are adding a new one. |
| `busy` | Whether a request is in progress. This temporarily disables controls. |
| `error` | A message to display if the request fails. |
| `notice` | A confirmation after saving, editing or deleting. |
| `ready` | Whether the first load succeeded. An empty ledger and a ledger still loading look different. |

Four functions handle the user's actions. `load()` fetches the list. `edit(item)` selects a row and scrolls to the form. `save(transaction)` creates or updates a row. `remove(item)` asks for confirmation and deletes the row after the server agrees.

The balance lives inside `App`. Its child `TransactionList` uses `.map()` to turn entries on the current page into rows. Each row uses `item._id` as its React key, so React can recognize the same entry even when its position changes.

### TransactionForm owns the draft

Open [TransactionForm.jsx](frontend/src/TransactionForm.jsx). The form needs to know which entry you are editing and what to do when you save. `App` passes this information as **props**, the inputs to a component.

| Prop from App | How the form uses it |
| --- | --- |
| `editing` | Prefills an existing entry and switches the heading to Edit transaction. |
| `accounts` | Suggests names from the ledger while still allowing a new name. |
| `busy` | Disables the fields while a request is running. |
| `onSave` | Calls the parent's `save` function with the completed draft. |
| `onCancel` | Tells the parent to leave edit mode. |

The form keeps three pieces of its own state. `type` decides which fields appear, `error` holds a local validation message and `id` identifies the new draft. Most typed values stay in the browser's input fields until you submit. That is why you do not see a separate `useState` for every field.

Try tracing the **Transfer** button. Choosing it changes `type`, so React replaces Category with To. The form now needs two different accounts. No request has been sent yet.

### TransactionList owns the history controls

Open [TransactionList.jsx](frontend/src/TransactionList.jsx). App passes the full array, account names, busy state and functions for Edit and Delete. The list remembers its own filters and page.

1. Search trims spaces and compares lowercase text across the merchant, category, note and both accounts.
2. Each transaction must also pass every selected filter. An account matches either side of a transfer.
3. The list filters the whole array before choosing a page. Changing a filter resets the page.
4. With 11 matches and five rows per page, Math.ceil(11 / 5) gives three pages. Page two starts at index five. The slice ends before index ten.
5. Removing the only row on page three leaves two pages. Math.min keeps the displayed page in range.

### Quick questions

- **Why does the balance stay the same during a search?** App gives every entry to getTotals. Only the list uses the filtered rows.
- **Which request does Edit send?** Edit fills the form locally. Save changes sends PUT with the selected ID.
- **Why validate twice?** The form gives quick feedback. Express also checks direct requests.
- **Where are the examples?** Demo mode uses khata_lite_demo. [samples.js](backend/src/samples.js) adds examples only when the collection is empty.
- **When would server pagination help?** For a larger ledger, returning a page at a time reduces downloads. The server would need to calculate overall balances across all records separately.

## 2. Follow a click on Save

Choose Expense, enter 200, keep Cash, type Food as the category and write Lunch in the note. The date defaults to the current day in Kathmandu.

In `TransactionForm.submit(event)`, `event.preventDefault()` keeps the browser from reloading the page. `FormData` reads the named inputs. The form trims extra spaces, matches existing account names without worrying about capitalization and checks required fields.

```js
paisa: Math.round(Number(data.amount) * 100)
```

The input gives us the text `"200"`. `Number` converts it to a number. Multiplying by 100 converts rupees to paisa. `Math.round` gives us a whole number. The app can now add and subtract integer amounts.

The form calls `onSave(draft)`. Look back at `onSave={save}` in `App.jsx`. **That call stays inside React.** The browser contacts the server a little later.

```js
const saved = editing
  ? await request('PUT', '/' + editing._id, transaction)
  : await request('POST', '', transaction)
```

Read this as a choice. If we are editing, update the entry identified by its ID. Otherwise, create a new entry. `await` pauses this function while it waits for the result.

## 3. Find the point where the browser contacts Express

Open [api.js](frontend/src/api.js). The line that actually sends the HTTP request is `fetch(endpoint + path, ...)`. A request has a **method** for the action, a **path** for the resource and, when needed, a **body** carrying data.

For lunch the browser sends `POST /api/transactions`. `JSON.stringify` turns the draft into text. The `Content-Type: application/json` header tells Express how to read it. Here is an example body with an illustrative ID and date.

```json
{
  "_id": "8b95f166-c725-476f-8953-f9473fa9cb61",
  "type": "expense",
  "paisa": 20000,
  "account": "Cash",
  "destination": "",
  "category": "Food",
  "merchant": "",
  "note": "Lunch",
  "date": "2026-06-15"
}
```

The browser is talking to Vite on port `5174`. [vite.config.js](frontend/vite.config.js) forwards requests starting with `/api` to Express on port `4001`. This forwarding is called a **proxy**. MongoDB listens separately on port `27017`. Only the backend needs the database address.

## 4. Walk through Express in order

Node.js runs the backend JavaScript. Express helps that code match HTTP requests to functions and run shared checks. Open [server.js](backend/src/server.js) and follow the `app.use` lines from top to bottom.

A **middleware** function gets `req` (the incoming request), `res` (the response it can send) and `next` (a function that passes control to the next step). It can also end the request early by sending a response.

| Step | What happens to lunch |
| --- | --- |
| 1. [logger.js](backend/src/middleware/logger.js) | Starts a timer, arranges to log the result when the response finishes, then calls `next()`. |
| 2. Local access check | Checks the hostname and any supplied browser origin. A failed check returns `403`. |
| 3. `express.json()` | Reads the JSON text into `req.body`. The body limit is 8 KB. |
| 4. [routes/transactions.js](backend/src/routes/transactions.js) | Matches the method and path. For POST it runs validation, then the create controller. |
| 5. [validateTransaction.js](backend/src/middleware/validateTransaction.js) | Checks the type, whole paisa amount, calendar date, account, field lengths and category or destination. It puts the cleaned values in `req.transaction`. |
| 6. [controllers/transactions.js](backend/src/controllers/transactions.js) | Uses the cleaned transaction to perform the database operation and sends a response. |

Why check the amount twice? A browser form can catch mistakes immediately, but someone can send a request directly to the API. If `paisa` is zero, the validator responds with `400`. The controller never runs, so MongoDB receives no write.

[errorHandler.js](backend/src/middleware/errorHandler.js) handles errors passed down the error path. For example, malformed JSON gets `400`, an oversized request gets `413` and an unexpected server failure gets `500`.

## 5. See what reaches MongoDB

The backend connects once during startup. [config/database.js](backend/src/config/database.js) uses Mongoose to connect to `mongodb://127.0.0.1:27017/khata_lite`. The server waits for that connection before it starts accepting requests.

**MongoDB** stores records called documents. **Mongoose** is the JavaScript library the backend uses to work with those documents. [models/Transaction.js](backend/src/models/Transaction.js) defines the **schema**, the rules for each field, and creates the `Transaction` model used to query and save entries.

```
khata_lite                 database
└── transactions           collection
    ├── income document    Cash, 100000 paisa
    └── expense document   Cash,  20000 paisa, Food, Lunch
```

Here are the two key lines in `createTransaction`.

```js
const created = await Transaction.create(req.transaction)
res.status(201).json(created)
```

The first line asks Mongoose to validate and save one document. Mongoose adds `createdAt` and `updatedAt` timestamps. The `date` field is separate because you might enter yesterday's lunch today. The second line sends the saved document back to the browser with HTTP status **201 Created**.

The form reuses its draft ID if a response gets lost. If the same ID and values arrive again, the controller returns the existing entry. Different values with that ID produce `409 Conflict`. This keeps a retry from counting lunch twice.

## 6. Follow the response back to the balance

[api.js](frontend/src/api.js) reads the JSON response into a JavaScript object. `App.save()` removes any old row with the same ID, inserts the saved object, sorts by date and creation time and calls `setTransactions(updated)`. The form clears on success. On failure, the draft stays available for correction.

React renders `App` again. [ledger.js](frontend/src/ledger.js) runs `getTotals(transactions)`. It adds income, subtracts expenses from their accounts and tracks each account by name in a `Map`. The `money()` function divides paisa by 100 for display.

| After each entry | Cash | eSewa | Total |
| --- | ---: | ---: | ---: |
| Add Rs 1,000 income to Cash | 1,000 | 0 | 1,000 |
| Pay Rs 200 for lunch | 800 | 0 | 800 |
| Move Rs 300 from Cash to eSewa | 500 | 300 | 800 |

**The balance is calculated from the saved entries.** A transfer changes two account balances while leaving income and expenses alone.

On refresh, React starts with an empty list. `useEffect(() => { load() }, [])` runs after the first render. The browser sends GET, Express reads the documents, and React calculates Rs 800 again. This is why you can close the tab without losing a saved lunch.

## 7. Trace the other three actions

All paths below start with `/api/transactions`. The `:id` stands for the selected document's actual ID.

| Action | Request | Mongoose operation | Successful response |
| --- | --- | --- | --- |
| Open or reload | `GET /` | `find().sort(...)` | `200` with the list |
| Save a new entry | `POST /` | `create(...)` | `201` with the entry |
| Save an edit | `PUT /:id` | `findByIdAndUpdate(...)` | `200` with the updated entry |
| Confirm deletion | `DELETE /:id` | `findByIdAndDelete(...)` | `204` with no body |

Clicking **Edit** only fills the form. Clicking **Save changes** sends the PUT request. For an edit or deletion, Express reads the ID from `req.params.id`. If that ID no longer exists, the controller returns `404`.

## 8. Watch one request yourself

The [root package.json](package.json) starts the [frontend](frontend/package.json) and [backend](backend/package.json) together with `npm run dev`. MongoDB runs separately as a Windows service.

1. With MongoDB running, run `npm run dev` from the `khata-lite` folder.
2. Open [Khata Lite](http://127.0.0.1:5174/). Press **F12**, select **Network**, then filter for `transactions`.
3. Refresh. Select the GET request and look at **Headers** for the method and **Response** for the saved list.
4. Compare it to the API terminal. In `GET /api/transactions 200 3.5 ms`, `200` means success and `3.5 ms` is an example of the time measured by Express. It excludes the time React takes to draw the page.

**Practice on paper.** Start from the last row of the table, where Cash is Rs 500 and eSewa is Rs 300. You discover lunch cost Rs 250. Which request would you expect after clicking Save changes, and what should each account and the total show? Trace your answer through `App.save()`, `updateTransaction()` and `getTotals()`.
