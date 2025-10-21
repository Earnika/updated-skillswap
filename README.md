# SkillSwap Network (MERN)

A MERN stack project scaffold for SkillSwap Network.

## Stack
- Backend: Node.js, Express, MongoDB (Mongoose), JWT Auth
- Frontend: React (Vite), Tailwind CSS, React Router, Axios

## Project Structure
```
/ (root)
  /client          # React frontend (Vite)
  /server          # Node.js backend (Express)
  .gitignore
  README.md
```

## Backend Setup (`/server`)
1. Create a `.env` file based on `.env.example`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/skillswap
JWT_SECRET=supersecret
```
2. Install dependencies and run dev server:
```
cd server
npm install
npm run dev
```
The server runs on http://localhost:5000.

## Frontend Setup (`/client`)
1. Install dependencies and run Vite dev server:
```
cd client
npm install
npm run dev
```
The app runs on http://localhost:5173. API calls to `/api` are proxied to http://localhost:5000.

## Scripts
- Server: `npm run dev` (nodemon), `npm start`
- Client: `npm run dev`, `npm run build`, `npm run preview`

## Notes
- Tailwind CSS is configured in the client.
- Vite dev server is configured to proxy `/api` to the backend.
- Basic Express error handling and health route available at `GET /api/health`.
