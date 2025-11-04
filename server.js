const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3001;

// Simple HTTP server
const server = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);
  
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  // Routes
  if (req.url === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'OK', 
      message: 'Medo.Ai Backend Server is running!',
      timestamp: new Date().toISOString()
    }));
    return;
  }
  
  if (req.url === '/api/test') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      message: 'Backend API is working correctly!',
      features: [
        'Clock and Date Display',
        'Image to PDF Converter', 
        'PDF Reader',
        'PDF Compressor',
        'Voice to Text',
        'Database Management',
        'AI Assistant'
      ]
    }));
    return;
  }
  
  // Default response
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Route not found' }));
});

server.listen(PORT, () => {
  console.log('🚀 Medo.Ai Backend Server running!');
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔧 Test API: http://localhost:${PORT}/api/test`);
  console.log(`🎨 Frontend URL: http://localhost:3000`);
  console.log(`⏰ Started at: ${new Date().toLocaleString('ar-SA')}`);
});
