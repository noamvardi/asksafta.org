# Deployment Guide for asksafta.org

## Option 1: Deploy to Vercel (Recommended - Easiest)

### Step 1: Create a Vercel Account
1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub (recommended) or email

### Step 2: Install Vercel CLI (Optional - for local testing)
```bash
npm install -g vercel
```

### Step 3: Deploy via Vercel Dashboard
1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository (or drag & drop your project folder)
3. Vercel will auto-detect Next.js settings
4. Click "Deploy"

### Step 4: Configure Your Domain on GoDaddy

1. **In Vercel Dashboard:**
   - Go to your project → Settings → Domains
   - Add your domain: `asksafta.org`
   - Also add `www.asksafta.org` if you want www support
   - Vercel will show you DNS records to configure

2. **In GoDaddy DNS Settings:**
   - Log into GoDaddy
   - Go to your domain → DNS Management
   - Add/Update these records:
     - **Type A**: `@` → Vercel's IP (shown in Vercel dashboard)
     - **Type CNAME**: `www` → `cname.vercel-dns.com`
   
   Or use Vercel's nameservers (easier):
   - In GoDaddy, go to Domain Settings → Nameservers
   - Change to "Custom" and use Vercel's nameservers (shown in Vercel dashboard)

### Step 5: Wait for DNS Propagation
- DNS changes can take 24-48 hours (usually much faster)
- Check status in Vercel dashboard

---

## Google Sheets Setup (Submissions will be saved to a spreadsheet)

The site is configured to save submissions to a Google Spreadsheet. You'll need to set up Google Sheets API access:

### Step 1: Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click "Create Project" or select an existing project
3. Give it a name (e.g., "Ask Safta") and create it

### Step 2: Enable Google Sheets API
1. In your project, go to "APIs & Services" → "Library"
2. Search for "Google Sheets API"
3. Click on it and press "Enable"

### Step 3: Create a Service Account
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "Service Account"
3. Give it a name (e.g., "asksafta-service")
4. Click "Create and Continue"
5. Skip the optional steps and click "Done"

### Step 4: Create and Download Service Account Key
1. Click on the service account you just created
2. Go to the "Keys" tab
3. Click "Add Key" → "Create new key"
4. Choose "JSON" format
5. Download the JSON file (keep it secure!)

### Step 5: Create Your Google Spreadsheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet
3. Name it something like "Ask Safta Submissions"
4. In the first row, add headers: `Timestamp`, `Name`, `Email`, `Question`
5. Copy the Spreadsheet ID from the URL:
   - URL looks like: `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`
   - Copy the `SPREADSHEET_ID` part

### Step 6: Share Spreadsheet with Service Account
1. In your Google Sheet, click "Share" button
2. Copy the service account email (found in the JSON file you downloaded, it looks like `something@project-id.iam.gserviceaccount.com`)
3. Paste it in the share dialog
4. Give it "Editor" permissions
5. Click "Send" (you can uncheck "Notify people" if you want)

### Step 7: Add Environment Variables in Vercel
1. Open the JSON file you downloaded in Step 4
2. Copy the entire contents of the JSON file
3. In Vercel dashboard → Your Project → Settings → Environment Variables
4. Add these variables:
   - `GOOGLE_SERVICE_ACCOUNT_CREDENTIALS` = paste the entire JSON file content here
   - `GOOGLE_SHEET_ID` = the spreadsheet ID from Step 5

⚠️ **Important**: The JSON needs to be on one line or properly escaped. You can use a tool like [JSON Escape](https://www.freeformatter.com/json-escape.html) to escape it, or just paste it directly (Vercel should handle it).

### Step 8: Redeploy
- After adding environment variables, Vercel will auto-redeploy
- Or trigger a manual redeploy

### Testing
1. Submit a test question on your site
2. Check your Google Spreadsheet - you should see a new row appear!

---

## Testing Locally Before Deploying

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Test production build locally
npm start
```

Visit `http://localhost:3000` to test.

---

## After Deployment

1. **Set up Google Sheets** (see Google Sheets Setup section above)
2. **Test the form submission** - submit a test question
3. **Check your Google Spreadsheet** - you should see the submission appear as a new row
4. **Monitor Vercel logs** if there are any issues (Project → Logs)

## Troubleshooting

### Submissions not appearing in Google Sheets?
- Check Vercel logs for errors (Project → Logs)
- Verify `GOOGLE_SERVICE_ACCOUNT_CREDENTIALS` is set correctly (should be valid JSON)
- Verify `GOOGLE_SHEET_ID` matches your spreadsheet ID
- Make sure you shared the spreadsheet with the service account email
- Make sure the service account has "Editor" permissions
- Check that Google Sheets API is enabled in your Google Cloud project

### Domain not working?
- DNS changes can take up to 48 hours (usually much faster)
- Use [whatsmydns.net](https://www.whatsmydns.net) to check DNS propagation
- Verify DNS records in GoDaddy match Vercel's requirements

