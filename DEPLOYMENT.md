# Deployment Guide

Complete step-by-step instructions for deploying the Question Bank System.

## Table of Contents

1. [Google Sheets Setup](#1-google-sheets-setup)
2. [Google Apps Script Deployment](#2-google-apps-script-deployment)
3. [Frontend Configuration](#3-frontend-configuration)
4. [Frontend Deployment Options](#4-frontend-deployment-options)
5. [Post-Deployment Testing](#5-post-deployment-testing)
6. [Troubleshooting](#6-troubleshooting)

---

## 1. Google Sheets Setup

### Step 1.1: Create Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Click **+ Blank** to create a new spreadsheet
3. Name it "Question Bank Database" (or your preferred name)
4. Copy the **Sheet ID** from the URL:
   ```
   https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit
                                         ^^^^^^^^^^^^^^^^
                                         Copy this part
   ```

### Step 1.2: Create Required Sheets

Create three sheets with exact names:

**Sheet 1: Questions**
1. Click the **+** button at the bottom to add a sheet
2. Rename to "Questions"
3. Add header row:
   ```
   id | question_text | option_a | option_b | option_c | correct_option | explanation_text | explanation_media_url | question_image_url | order
   ```

**Sheet 2: Students**
1. Add another sheet
2. Rename to "Students"
3. Add header row:
   ```
   student_id | name | email | exam_date | score | percentage | time_spent | status
   ```

**Sheet 3: Logs**
1. Add another sheet
2. Rename to "Logs"
3. Add header row:
   ```
   timestamp | student_id | question_id | selected_answer | correct | ip_address
   ```

### Step 1.3: Format Headers (Optional but Recommended)

1. Select header row in each sheet
2. Make text **bold**
3. Set background color to dark blue (#1a365d)
4. Set text color to white (#ffffff)

### Step 1.4: Add Sample Data

Add at least one question to test:

```
q1 | What is the standard sea level pressure? | 29.92 inHg | 30.00 inHg | 28.00 inHg | a | Standard atmospheric pressure at sea level is 29.92 inches of mercury or 1013.25 millibars. | | | 1
```

---

## 2. Google Apps Script Deployment

### Step 2.1: Open Apps Script Editor

1. In your Google Sheet, go to **Extensions** > **Apps Script**
2. Delete any existing code in the editor
3. The project will be named "Question Bank" by default (you can rename it)

### Step 2.2: Add Backend Code

1. Copy the entire content from `backend/Code.gs`
2. Paste into the Apps Script editor
3. **IMPORTANT**: Update the configuration:
   ```javascript
   const CONFIG = {
     SHEET_ID: 'PASTE_YOUR_SHEET_ID_HERE',  // ← Update this!
     // ... rest of config
   };
   ```

### Step 2.3: Save the Project

1. Click the **Save** icon (💾) or press `Ctrl+S` / `Cmd+S`
2. Give the project a name if prompted
3. Verify no syntax errors appear

### Step 2.4: Test the Functions (Optional)

1. Select `getStatistics` from the function dropdown
2. Click **Run**
3. Authorize the app when prompted:
   - Click **Review Permissions**
   - Choose your Google account
   - Click **Advanced** > **Go to [Project Name] (unsafe)**
   - Click **Allow**
4. Check the **Execution log** for output

### Step 2.5: Deploy as Web App

1. Click **Deploy** > **New deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Select **Web app**
4. Configure deployment:
   - **Description**: "Question Bank API v1"
   - **Execute as**: **Me** (your email)
   - **Who has access**: **Anyone**
5. Click **Deploy**
6. **IMPORTANT**: Copy the **Web app URL**
   ```
   https://script.google.com/macros/s/DEPLOYMENT_ID/exec
                                      ^^^^^^^^^^^^^^
                                      Save this entire URL!
   ```
7. Click **Done**

### Step 2.6: Test the API

Test using curl or Postman:

```bash
curl -X POST "YOUR_WEB_APP_URL" \
  -H "Content-Type: application/json" \
  -d '{"action":"getQuestions"}'
```

Expected response:
```json
{
  "status": "success",
  "data": [ ... questions ... ],
  "cached": false
}
```

---

## 3. Frontend Configuration

### Step 3.1: Update API Configuration

1. Open `js/api.js` in your text editor
2. Find the `CONFIG` object
3. Update `BASE_URL`:
   ```javascript
   const CONFIG = {
       BASE_URL: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
       // ^^ Paste your Web App URL here
       // ... rest of config
   };
   ```
4. Save the file

### Step 3.2: (Optional) Customize Branding

**Update Footer**:
- Edit `index.html` and `exam.html`
- Find the `<footer>` section
- Update developer credentials if needed

**Update Colors** (Advanced):
- Edit `css/styles.css`
- Modify CSS variables in `:root`

---

## 4. Frontend Deployment Options

Choose one deployment method:

### Option A: GitHub Pages (Recommended - Free & Easy)

1. **Create GitHub Repository**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/question-bank.git
   git push -u origin main
   ```

2. **Enable GitHub Pages**:
   - Go to repository **Settings**
   - Scroll to **Pages** section
   - Source: **main** branch, **/ (root)** folder
   - Click **Save**
   - Your site will be at: `https://YOUR_USERNAME.github.io/question-bank/`

3. **Wait 2-5 minutes** for deployment

### Option B: Netlify (Free & Fast)

1. Go to [Netlify](https://www.netlify.com/)
2. Sign up / Log in
3. Click **Add new site** > **Deploy manually**
4. Drag and drop your entire project folder
5. Site deployed instantly at: `https://random-name.netlify.app`
6. (Optional) Configure custom domain in settings

### Option C: Vercel (Free & Easy)

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```
2. In project directory:
   ```bash
   vercel
   ```
3. Follow prompts
4. Site deployed at: `https://your-project.vercel.app`

### Option D: Traditional Web Hosting

1. **Via FTP/SFTP**:
   - Connect to your hosting provider
   - Upload all files to `public_html` or `www` directory
   - Access via your domain

2. **Via cPanel**:
   - Log in to cPanel
   - Go to **File Manager**
   - Navigate to `public_html`
   - Click **Upload**
   - Upload all files

---

## 5. Post-Deployment Testing

### 5.1: Landing Page Test

1. Navigate to your deployed URL
2. Verify:
   - ✅ Page loads without errors
   - ✅ Theme toggle button works
   - ✅ "Start Examination" button appears
   - ✅ Responsive on mobile
   - ✅ No console errors (F12)

### 5.2: Student ID Test

1. Click "Start Examination"
2. Enter student ID: `TEST_001`
3. Click "Begin"
4. Verify redirect to exam page

### 5.3: Exam Functionality Test

1. Verify questions load
2. Click an option
3. Verify:
   - ✅ Option highlights (green/red)
   - ✅ Correct answer shows
   - ✅ Explanation appears (if exists)
   - ✅ Score updates in header

### 5.4: Navigation Test

1. Click "Next" button
2. Navigate through multiple questions
3. Click "Previous" button
4. Verify navigation works smoothly

### 5.5: Submission Test

1. Answer at least one question
2. Navigate to last question
3. Click "Submit Exam"
4. Verify:
   - ✅ Results modal appears
   - ✅ Score is correct
   - ✅ Percentage calculated
   - ✅ Pass/Fail status shown

### 5.6: Database Verification

1. Open your Google Sheet
2. Check **Students** sheet:
   - New row with TEST_001
   - Score, percentage recorded
3. Check **Logs** sheet:
   - Answer logs appear
   - Timestamps correct

---

## 6. Troubleshooting

### Issue: "API not configured"

**Cause**: Frontend not connected to backend

**Solution**:
1. Verify `BASE_URL` in `js/api.js`
2. Ensure URL starts with `https://script.google.com`
3. Clear browser cache
4. Hard reload (Ctrl+Shift+R / Cmd+Shift+R)

### Issue: "Failed to load questions"

**Possible Causes**:

1. **Wrong Sheet ID**:
   - Verify `SHEET_ID` in Apps Script
   - Re-deploy Apps Script after changes

2. **Sheet names incorrect**:
   - Must be exactly: "Questions", "Students", "Logs"
   - Case-sensitive

3. **No questions in sheet**:
   - Add at least one question
   - Run `clearCache()` in Apps Script

### Issue: "Authorization required"

**Cause**: Apps Script not authorized

**Solution**:
1. Go to Apps Script editor
2. Run any function manually
3. Complete authorization flow
4. Re-deploy if needed

### Issue: Answers not saving

**Possible Causes**:

1. **Deployment settings**:
   - Ensure "Execute as: Me"
   - Ensure "Who has access: Anyone"

2. **Sheet permissions**:
   - You must be the sheet owner
   - Or have edit permissions

3. **CORS issues**:
   - Apps Script handles CORS automatically
   - Check browser console for errors

### Issue: Images not loading

**Causes & Solutions**:

1. **URL not accessible**:
   - Verify image URL in browser
   - Ensure public access

2. **Google Drive links**:
   - Use direct image link, not preview link
   - Format: `https://drive.google.com/uc?export=view&id=FILE_ID`

3. **Mixed content**:
   - Ensure image URLs use `https://`

### Issue: Theme not persisting

**Cause**: LocalStorage disabled

**Solution**:
1. Enable cookies/storage in browser
2. Check browser privacy settings
3. Test in incognito (should work but won't persist)

---

## 7. Updating After Deployment

### Update Questions

1. Edit Google Sheet directly
2. Questions update immediately
3. Cache clears after 5 minutes
4. Or run `clearCache()` in Apps Script

### Update Frontend Code

**GitHub Pages**:
```bash
git add .
git commit -m "Update description"
git push
```
Wait 2-5 minutes for deployment

**Netlify/Vercel**:
- Changes deploy automatically on git push
- Or drag-drop new files manually

### Update Backend (Apps Script)

1. Edit code in Apps Script editor
2. Save changes
3. Click **Deploy** > **Manage deployments**
4. Click edit icon (pencil) on active deployment
5. Change **Version** to "New version"
6. Click **Deploy**
7. URL remains the same (no frontend changes needed)

---

## 8. Production Checklist

Before going live:

- [ ] All sample/test data removed
- [ ] Real questions added
- [ ] Branding customized
- [ ] API endpoint secured (optional token)
- [ ] SSL/HTTPS enabled
- [ ] Cross-browser testing complete
- [ ] Mobile testing complete
- [ ] Performance testing complete
- [ ] Backup strategy in place
- [ ] Documentation reviewed
- [ ] Support contact added

---

## 9. Backup Strategy

### Automated Backups (Recommended)

1. **Google Sheet Backup**:
   - File > Version history > See version history
   - Automatic versioning enabled

2. **Frontend Backup**:
   - Git repository (automatic with commits)
   - Download archive from host

### Manual Backups

1. **Export Google Sheet**:
   - File > Download > Excel (.xlsx)
   - Save with date: `questions-backup-2024-02-11.xlsx`

2. **Export Students Data**:
   - Copy Students sheet
   - File > Download > CSV

3. **Frontend Files**:
   - Download entire directory
   - Create ZIP archive

---

## Support

For additional help:
- Review README.md
- Check TESTING.md
- Verify all configuration steps
- Check browser console for errors
- Check Apps Script execution logs

---

**Deployment Guide Version**: 1.0  
**Last Updated**: February 2024
