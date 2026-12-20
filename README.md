# Pocket — Personal Expense Tracker

A responsive, lightweight expense tracker built with HTML, CSS and vanilla JavaScript. It runs locally with Node.js and stores your entries in the browser's `localStorage` (no database or account required).

## Features
- Add expenses with a description, amount, date and category.
- Delete expenses with a confirmation prompt.
- See all-time spending, current-month spending and transaction count.
- Review monthly spending in a 12-month chart; click a bar to filter transactions.
- Filter the transaction list by month and category.
- Responsive layout for desktop and mobile.
- INR currency formatting and browser-local persistence.

## Requirements
- Node.js 18 or newer (Node 20 LTS recommended).

## Run in VS Code
1. Extract this folder and open it in VS Code (`File → Open Folder`).
2. Open the integrated terminal (`Terminal → New Terminal`).
3. Run `npm test` to execute the automated tests.
4. Run `npm start` to launch the website.
5. Open **http://localhost:3000** in your browser.

You can also open `index.html` directly, but using the local server is recommended.

## Data and privacy
Expenses are saved in this browser on this device under `pocket-expenses-v1`. Clearing browser site data will remove them. This starter app does not send expense data to a server or sync it between devices.
