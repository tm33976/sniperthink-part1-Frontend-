const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

//JSON File Store 
const DB_FILE = path.join(__dirname, 'submissions.json');

function loadSubmissions() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to load submissions.json, starting fresh:', err.message);
  }
  return [];
}

function saveSubmissions(submissions) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(submissions, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save submissions.json:', err.message);
  }
}

// Load from disk on startup
let submissions = loadSubmissions();
console.log(`Loaded ${submissions.length} existing submission(s) from submissions.json`);

// Routes

app.post('/api/interest', async (req, res) => {
  const { name, email, step } = req.body;

  if (!name || !email || !step) {
    return res.status(400).json({ error: 'name, email, and step are required.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  await new Promise((resolve) => setTimeout(resolve, 800));

  const submission = {
    id: Date.now(),
    name,
    email,
    step,
    submittedAt: new Date().toISOString(),
  };

  submissions.push(submission);
  saveSubmissions(submissions);

  console.log(`New submission saved (total: ${submissions.length}):`, submission);

  res.status(201).json({
    success: true,
    message: `Thanks ${name}! We've noted your interest in "${step}".`,
    submission,
  });
});

// Get all submissions
app.get('/api/submissions', (req, res) => {
  res.json({ total: submissions.length, submissions });
});

// Delete a submission by id
app.delete('/api/submissions/:id', (req, res) => {
  const id = Number(req.params.id);
  const before = submissions.length;
  submissions = submissions.filter((s) => s.id !== id);
  if (submissions.length === before) {
    return res.status(404).json({ error: 'Submission not found.' });
  }
  saveSubmissions(submissions);
  res.json({ success: true, message: 'Submission deleted.' });
});

// Health check — used by keep-alive ping
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Keep Alive (prevents Render free tier cold start) 
const RENDER_URL = process.env.RENDER_EXTERNAL_URL;

if (RENDER_URL) {
  const PING_INTERVAL = 14 * 60 * 1000; // every 14 minutes
  setInterval(async () => {
    try {
      const https = require('https');
      https.get(`${RENDER_URL}/health`, (res) => {
        console.log(`Keep-alive ping sent → status: ${res.statusCode}`);
      }).on('error', (err) => {
        console.error('Keep-alive ping failed:', err.message);
      });
    } catch (err) {
      console.error('Keep-alive error:', err.message);
    }
  }, PING_INTERVAL);
  console.log(`Keep-alive enabled — pinging ${RENDER_URL}/health every 14 minutes`);
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));