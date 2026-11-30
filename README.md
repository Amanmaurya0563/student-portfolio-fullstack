# Student Portfolio – Full-Stack Starter

A beginner-friendly portfolio website with:
- Frontend: HTML, CSS and browser JavaScript
- Backend: Node.js and Express
- Database: SQLite (via sql.js)

## 1. Install Node.js

Download the current **LTS** version from https://nodejs.org/ and install it.
After installation, close and reopen VS Code.

In the VS Code terminal, verify:

```powershell
node -v
npm -v
```

Both commands should print version numbers.

## 2. Open this folder in VS Code

Open the `student-portfolio-fullstack` folder.

## 3. Install project packages

Open Terminal → New Terminal and run:

```powershell
npm install
```

## 4. Start the website

Run:

```powershell
npm start
```

You should see:

`Student Portfolio is running at http://localhost:3000`

Open this address in Chrome:

http://localhost:3000

Keep the terminal open while using the website.

## 5. Test the backend

Open:

http://localhost:3000/api/health

You should see a JSON response indicating the backend is running.

## 6. Test the database

Use the contact form on the website and send a test message.
The server saves it in `data/portfolio.sqlite`.

## 7. Stop the server

Click the terminal and press `Ctrl + C`.

## Personalize the portfolio

Open `server.js` and find the `/api/portfolio` route.
Change the sample name, about text, skills and projects to your own information.
Save the file and restart the server.

## Troubleshooting

- If `node` or `npm` is not recognized, install Node.js LTS, then restart VS Code.
- If `npm install` fails, copy the complete terminal error and share it for troubleshooting.
- If port 3000 is busy, close the other app using it, or run PowerShell with `$env:PORT=3001; npm start`, then open http://localhost:3001.
