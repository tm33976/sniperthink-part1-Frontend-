# SniperThink — Interactive Strategy Flow

Full Stack Assignment — Part 1: Frontend + Backend API

## Project Structure

```
sniperthink/
├── frontend/          # React + Vite app
│   ├── src/
│   │   ├── components/
│   │   │   ├── StrategyFlow.jsx    # Main section (scroll + active tracking)
│   │   │   ├── StepCard.jsx        # Individual animated step card
│   │   │   ├── ProgressIndicator.jsx # Sidebar progress tracker
│   │   │   └── InterestModal.jsx   # API-connected interest form
│   │   ├── data/
│   │   │   └── steps.js            # Structured step data (no hardcoded JSX)
│   │   ├── hooks/
│   │   │   └── useScroll.js        # Custom hooks: scroll progress + IntersectionObserver
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── backend/           # Node.js + Express API
    ├── server.js
    └── package.json
```

## Quick Start

### 1. Backend

```bash
cd backend
npm install
npm run dev       # Runs on http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # Edit VITE_API_URL if needed
npm run dev            # Runs on http://localhost:5173
```

---

## Architecture & Design Decisions

### Frontend

**React Architecture**
- Functional components with hooks only
- Custom `useScrollProgress` hook using `getBoundingClientRect` for scroll-based progress
- Custom `useInViewport` hook wrapping `IntersectionObserver` for entrance animations
- All step data sourced from `data/steps.js` — fully decoupled from JSX

**Animation Strategy**
- 5 distinct entrance animations: slide-up, slide-left, zoom-in, slide-right, flip-in
- Triggered by `IntersectionObserver` — no layout thrashing, no scroll listeners for animations
- Scroll progress bar responds live to scroll position (CSS height transition)
- Hover interactions: glow reveal, icon scale, bottom line sweep, card lift
- Click interaction: "I'm Interested" opens animated modal with async form

**Performance**
- All scroll listeners use `{ passive: true }`
- Animations use CSS `transform` and `opacity` only — compositor-friendly, no repaints
- `IntersectionObserver` replaces scroll listeners for entrance detection
- No external animation libraries — pure CSS transitions

**State Management**
- Local `useState` for: active step index, modal open/close, form values, API status
- `useRef` for scroll container and card elements array

### Backend

**POST /api/interest**
- Accepts: `{ name, email, step }`
- Validates required fields and email format
- Simulates 800ms async processing delay
- Returns `{ success, message, submission }`

**Error Handling**
- 400 for missing/invalid fields
- Frontend shows loading spinner, success state, or error message

---

## API Reference

### POST /api/interest

**Request:**
```json
{
  "name": "Rahul",
  "email": "rahul@company.com",
  "step": "Intelligence Gathering"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Thanks Alex! We've noted your interest in \"Intelligence Gathering\".",
  "submission": {
    "id": 1718000000000,
    "name": "Tushar",
    "email": "tushar@company.com",
    "step": "Intelligence Gathering",
    "submittedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

**Error Response (400):**
```json
{ "error": "name, email, and step are required." }
```

### GET /api/submissions
Returns all collected interest submissions.

### GET /health
Returns `{ "status": "ok" }`.

---

## 📄 Author

👨‍💻 **Tushar Mishra**  
📧 tm3390782@gmail.com  
