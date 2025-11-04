const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic routes for testing
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Medo.Ai Backend Server is running!' });
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend API is working correctly!' });
});

// File upload route (basic)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  res.json({ 
    message: 'File uploaded successfully', 
    fileName: req.file.originalname,
    fileSize: req.file.size 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Medo.Ai Backend Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔧 Test API: http://localhost:${PORT}/api/test`);
});
