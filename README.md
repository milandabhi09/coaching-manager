# Coaching Manager

Coaching centres ke liye students, attendance status aur fees status sambhalne ka full stack app.

## Features
- Register aur login (bcrypt, JWT)
- Student add aur delete
- Present/Absent aur Paid/Pending status
- Pending fees ka total
- Har teacher ko sirf apne students dikhte hain

## Tech Stack
React, Vite, Node.js, Express, MongoDB

## Run kaise karein
MongoDB chalu rakho aur `server/.env` mein `JWT_SECRET` likho.

Backend:

```bash
cd server
npm install
node server.js
```

Frontend (root folder mein, dusre terminal se):

```bash
npm install
npm run dev
```