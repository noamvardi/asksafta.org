# Ask Safta

A simple, elegant website for collecting questions for an article about a grandmother's life in Israel since 1939.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Submissions

All submissions are saved in the `submissions/` directory:
- Individual submission files: `submission-[timestamp].json`
- Master log: `all-submissions.json`

Each submission includes:
- The question
- Submitter's name (or "Anonymous")
- Submitter's email (if provided)
- Timestamp

## Deployment

The site is ready to deploy to Vercel, Netlify, or any Next.js-compatible hosting platform.

For production deployment:
```bash
npm run build
npm start
```

## Domain

Configure your domain (asksafta.org) through your hosting provider's DNS settings.
