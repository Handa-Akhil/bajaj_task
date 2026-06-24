BFHL - Chitkara Full Stack Challenge

Run the backend server:

1. cd backend
2. npm install
3. npm run dev   # or `npm start` to run without nodemon

The server exposes POST /bfhl (Content-Type: application/json) and has CORS enabled.

Frontend:

Open `frontend/index.html` in a browser (or serve it from any static host). The page posts to `/bfhl` relative to its origin.

Notes:
- Update `backend/controllers/bfhlController.js` identity fields before submission if needed.
