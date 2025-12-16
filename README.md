# BIRS Zoom Web Client

A browser-based Zoom meeting client built with the Zoom Web SDK 2.18.0.

## Overview

This application allows users to join Zoom meetings directly from a web browser without installing the Zoom desktop client.

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- A Zoom Developer account
- SDK Key and Secret from the [Zoom Marketplace](https://marketplace.zoom.us/)

## Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/birsClient.git
cd birsClient
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Set your Zoom SDK credentials as environment variables:

```bash
export ZOOM_SDK_KEY="your_sdk_key_here"
export ZOOM_SDK_SECRET="your_sdk_secret_here"
```

For production, use a `.env` file or your deployment platform's secrets management.

### 4. Start the Server

```bash
npm start
```

The server will start on port 4000 (or the port specified in the `PORT` environment variable).

### 5. Access the Application

Open your browser and navigate to:

```
http://localhost:4000
```

## Usage

1. Enter your display name
2. Enter the Zoom meeting number
3. Enter the meeting password (if required)
4. Click "Join" to generate a meeting link
5. Click the generated link to join the meeting

## Project Structure

```
birsClient/
├── app/                  # Frontend web application
│   ├── js/
│   │   ├── index.js      # Landing page logic
│   │   ├── meeting.js    # Zoom meeting initialization
│   │   └── tool.js       # Utility functions
│   ├── index.html        # Landing page
│   └── meeting.html      # Zoom meeting page
├── server.js             # Express server with signature generation
├── package.json          # Dependencies and scripts
└── README.md
```

## API Endpoints

### POST /api/signature

Generates a Zoom SDK signature for joining meetings.

**Request body:**
```json
{
  "meetingNumber": "1234567890",
  "role": 0
}
```

**Response:**
```json
{
  "signature": "...",
  "sdkKey": "..."
}
```

### GET /api/health

Health check endpoint.

## Security Notes

- SDK signatures are generated server-side to protect your SDK Secret
- Never expose your SDK Secret in client-side code
- Use HTTPS in production environments
- Consider adding rate limiting for the signature endpoint

## Browser Compatibility

The Zoom Web SDK works best in:
- Chrome (recommended)
- Firefox
- Microsoft Edge (Chromium-based)

## Troubleshooting

### "Server configuration error" message

Ensure `ZOOM_SDK_KEY` and `ZOOM_SDK_SECRET` environment variables are set.

### "Invalid Signature" error

- Verify your SDK Key and Secret are correct
- Check that the meeting number is valid
- Ensure your Zoom SDK app is properly configured in the Marketplace

### Audio/Video not working

- Ensure your browser has permissions to access camera and microphone
- Check that you're using HTTPS (required for media access in most browsers)

## License

MIT License - see the LICENSE file for details.
