# Fins-App

Khata Lite is a single-page personal ledger built with React, Vite, Express and MongoDB. It records income, expenses and transfers. It stores whole paisa and displays rupees.

## Run locally

Install Node.js 22.12 or newer and npm. Start MongoDB on 127.0.0.1:27017. If the Windows MongoDB service is stopped, run `Start-Service MongoDB` in an administrator PowerShell window.

From this folder run

```sh
npm ci
npm run dev
```

Open [Khata Lite](http://127.0.0.1:5174/). The terminal shows frontend and API logs. Press Ctrl+C to stop both. MongoDB runs separately. This local app is for one user and has no sign-in.

| Mode | Command | Browser port | API port | Database |
| --- | --- | --- | --- | --- |
| Personal | `npm run dev` | 5174 | 4001 | khata_lite |
| Sample | `npm run demo` | 5175 | 4002 | khata_lite_demo |

## Try the sample ledger

Run `npm run demo` and open [the demo](http://127.0.0.1:5175/). It shows **Demo · Sample data**. An empty demo collection gets 11 entries on startup. Edits persist separately from the personal ledger.

1. Enter a Cash expense of Rs 200 for Food with the note Lunch. Save and refresh.
2. Search for Lunch, edit the amount to Rs 250 and delete that entry.
3. Combine Expense with Food. Reset, then select Transfer and eSewa.
4. Reset and page through the original 11 entries. The full balance stays the same.

## Project notes

- [Reading guide](READING.md) follows one transaction from the React form to MongoDB and back.
- [Test checklist](CHECKS.md) lists the browser and API checks.
- `npm run build` creates the frontend bundle.
- For separate terminals run `npm run dev -w backend` and `npm run dev -w frontend`.

The API accepts GET and POST at `/api/transactions`, and PUT and DELETE at `/api/transactions/:id`. The browser filters the full list in memory, which suits a small personal ledger.
