const express = require('express');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

// Zoom SDK credentials - set these via environment variables
const SDK_KEY = process.env.ZOOM_SDK_KEY || '';
const SDK_SECRET = process.env.ZOOM_SDK_SECRET || '';

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'app')));

// Generate Zoom SDK signature
function generateSignature(sdkKey, sdkSecret, meetingNumber, role) {
  const iat = Math.round(Date.now() / 1000) - 30;
  const exp = iat + 60 * 60 * 2; // 2 hours

  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sdkKey: sdkKey,
    appKey: sdkKey,
    mn: meetingNumber,
    role: role,
    iat: iat,
    exp: exp,
    tokenExp: exp
  };

  const base64Header = Buffer.from(JSON.stringify(header)).toString('base64url');
  const base64Payload = Buffer.from(JSON.stringify(payload)).toString('base64url');

  const signature = crypto
    .createHmac('sha256', sdkSecret)
    .update(`${base64Header}.${base64Payload}`)
    .digest('base64url');

  return `${base64Header}.${base64Payload}.${signature}`;
}

// API endpoint for signature generation
app.post('/api/signature', (req, res) => {
  const { meetingNumber, role } = req.body;

  if (!SDK_KEY || !SDK_SECRET) {
    return res.status(500).json({
      error: 'Server configuration error: SDK credentials not set'
    });
  }

  if (!meetingNumber) {
    return res.status(400).json({
      error: 'Meeting number is required'
    });
  }

  const meetingRole = parseInt(role, 10) || 0;

  try {
    const signature = generateSignature(
      SDK_KEY,
      SDK_SECRET,
      parseInt(meetingNumber, 10),
      meetingRole
    );

    res.json({
      signature: signature,
      sdkKey: SDK_KEY
    });
  } catch (error) {
    console.error('Signature generation error:', error);
    res.status(500).json({
      error: 'Failed to generate signature'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    configured: !!(SDK_KEY && SDK_SECRET)
  });
});

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'app', 'index.html'));
});

// Serve meeting.html
app.get('/meeting.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'app', 'meeting.html'));
});

app.listen(PORT, () => {
  console.log(`BIRS Zoom Client server running on http://localhost:${PORT}`);
  if (!SDK_KEY || !SDK_SECRET) {
    console.warn('WARNING: ZOOM_SDK_KEY and ZOOM_SDK_SECRET environment variables not set');
  }
});
