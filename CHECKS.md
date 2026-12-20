# Verification checklist

These checks passed with Chrome, the local Express API and the isolated MongoDB sample ledger. Run npm run demo to repeat them with the initial 11 entries.

| Check | Expected result |
| --- | --- |
| Pages | Five, five and one rows. Previous and Next are disabled at the corresponding ends. |
| Search | Typing cOrNEr from page three finds Corner Cafe on page one. |
| Combine filters | Expense, Cash and Food keep that match. Bank shows no results. |
| Reset | Clears the filters and query and returns to page one. |
| Transfer | Searching Bank with Transfer and eSewa finds the transfer into eSewa. |
| Balance | The original balance stays Rs 18,900 during filtering and paging. |
| Form validation | A transfer from Cash to cash is rejected. |
| Create and read | Save a Rs 200 expense. POST returns 201 and 20,000 paisa. Reload and find its note. |
| Edit | Change the amount to Rs 250. PUT returns 200 and the same ID. The updated amount survives reload. |
| Delete | DELETE returns 204 and the original balance returns. |
| Last row | Removing the only row on page three moves the view to page two. The sample was restored after testing. |
| Invalid data | Zero paisa returns HTTP 400. |
| Network failure | Blocking the list request displays an error. Unblocking it and choosing Reload ledger restores the list. |
| Responsive layout | A 100-character merchant fits without horizontal page scrolling at 320, 375, 768 and 1200 pixels. |
| Build | npm run build completes successfully. |
