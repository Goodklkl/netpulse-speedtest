const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Disable compression/etag so speed measurements reflect raw network throughput
app.set('etag', false);
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Pre-generate 1 MB random buffer to avoid CPU bottleneck while streaming
const CHUNK_SIZE = 1024 * 1024;
const randomChunk = crypto.randomBytes(CHUNK_SIZE);

// 1. Ping endpoint
app.get('/api/ping', (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.status(200).json({ ok: true, ts: Date.now() });
});

// 2. Download endpoint (?mb=10)
app.get('/api/download', (req, res) => {
  const mb = Math.min(Math.max(parseInt(req.query.mb, 10) || 10, 1), 100);
  const totalBytes = mb * 1024 * 1024;

  res.set({
    'Content-Type': 'application/octet-stream',
    'Content-Length': totalBytes,
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Content-Encoding': 'identity'
  });

  let sent = 0;
  function writeChunk() {
    while (sent < totalBytes) {
      const remaining = totalBytes - sent;
      const buf = remaining >= CHUNK_SIZE ? randomChunk : randomChunk.subarray(0, remaining);
      sent += buf.length;
      if (!res.write(buf)) {
        res.once('drain', writeChunk);
        return;
      }
    }
    res.end();
  }
  writeChunk();
});

// 3. Upload endpoint (receives and discards raw bytes)
app.post('/api/upload', (req, res) => {
  let received = 0;
  req.on('data', (chunk) => {
    received += chunk.length;
  });
  req.on('end', () => {
    res.set('Cache-Control', 'no-store');
    res.status(200).json({ ok: true, bytes: received });
  });
});

app.listen(PORT, () => {
  console.log(`NetPulse Speed Test server running at http://localhost:${PORT}`);
});
