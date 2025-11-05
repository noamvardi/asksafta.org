import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir, readFile } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { google } from 'googleapis'

// Check if we're in a serverless environment (Vercel, Netlify, etc.)
const isServerless = process.env.VERCEL || process.env.NETLIFY

async function addToGoogleSheets(submission: {
  question: string
  name: string
  email: string
  timestamp: string
}) {
  // Check if credentials are configured
  const credentialsJson = process.env.GOOGLE_SERVICE_ACCOUNT_CREDENTIALS
  if (!credentialsJson) {
    console.warn('Google Sheets not configured: GOOGLE_SERVICE_ACCOUNT_CREDENTIALS not set')
    console.warn('Available env vars:', Object.keys(process.env).filter(k => k.includes('GOOGLE')))
    return false // Return false instead of throwing
  }

  const spreadsheetId = process.env.GOOGLE_SHEET_ID
  if (!spreadsheetId) {
    console.warn('Google Sheets not configured: GOOGLE_SHEET_ID not set')
    return false // Return false instead of throwing
  }

  try {
    // Try to parse the JSON - handle both escaped and unescaped formats
    let credentials
    try {
      credentials = JSON.parse(credentialsJson)
    } catch (parseError) {
      // If parsing fails, try unescaping first (Vercel sometimes escapes JSON)
      try {
        const unescaped = credentialsJson.replace(/\\"/g, '"').replace(/\\n/g, '\n')
        credentials = JSON.parse(unescaped)
      } catch (secondError) {
        console.error('Failed to parse GOOGLE_SERVICE_ACCOUNT_CREDENTIALS:', parseError)
        console.error('Credentials length:', credentialsJson.length)
        console.error('First 100 chars:', credentialsJson.substring(0, 100))
        return false
      }
    }

    // Authenticate with Google Sheets API
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    })

    const sheets = google.sheets({ version: 'v4', auth })

    // Format the timestamp for readability
    const formattedDate = new Date(submission.timestamp).toLocaleString('en-US', {
      dateStyle: 'short',
      timeStyle: 'short',
    })

    // Prepare the row data
    const rowData = [
      formattedDate,
      submission.name,
      submission.email || '(no email)',
      submission.question,
    ]

    // Append the row to the sheet
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Sheet1!A:D', // Adjust range as needed
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [rowData],
      },
    })

    return true
  } catch (error) {
    console.error('Error adding to Google Sheets:', error)
    return false // Return false on error instead of throwing
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { question, name, email } = body

    if (!question || !question.trim()) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      )
    }

    const submission = {
      question: question.trim(),
      name: name?.trim() || 'Anonymous',
      email: email?.trim() || '',
      timestamp: new Date().toISOString(),
    }

    // In production/serverless, save to Google Sheets
    if (isServerless) {
      const sheetsResult = await addToGoogleSheets(submission)
      if (!sheetsResult) {
        console.warn('Submission received but not saved to Google Sheets (credentials not configured)')
        // Still return success - don't fail the submission
        // TODO: Set up Google Sheets credentials in Vercel environment variables
      }
    } else {
      // Local development: save to filesystem AND try Google Sheets if configured
      try {
        const submissionsDir = path.join(process.cwd(), 'submissions')
        if (!existsSync(submissionsDir)) {
          await mkdir(submissionsDir, { recursive: true })
        }

        // Save individual submission file
        const filename = `submission-${Date.now()}.json`
        const filepath = path.join(submissionsDir, filename)
        await writeFile(filepath, JSON.stringify(submission, null, 2), 'utf-8')

        // Also append to a master log file
        const logPath = path.join(submissionsDir, 'all-submissions.json')
        let allSubmissions = []
        
        if (existsSync(logPath)) {
          const existingContent = await readFile(logPath, 'utf-8')
          allSubmissions = JSON.parse(existingContent)
        }
        
        allSubmissions.push(submission)
        await writeFile(logPath, JSON.stringify(allSubmissions, null, 2), 'utf-8')
      } catch (fileError) {
        console.error('Error saving to filesystem:', fileError)
      }

      // Also try to save to Google Sheets in local dev if configured
      if (process.env.GOOGLE_SERVICE_ACCOUNT_CREDENTIALS && process.env.GOOGLE_SHEET_ID) {
        try {
          await addToGoogleSheets(submission)
        } catch (sheetsError) {
          console.error('Error saving to Google Sheets in dev:', sheetsError)
        }
      }
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('Error processing submission:', error)
    return NextResponse.json(
      { error: 'Failed to process submission' },
      { status: 500 }
    )
  }
}
