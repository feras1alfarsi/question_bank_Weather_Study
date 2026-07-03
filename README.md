# Aviation Question Bank System

A production-ready, full-stack web application for managing and delivering aviation examination questions. Built with vanilla JavaScript, Google Sheets as the database, and Google Apps Script as the backend API.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🎯 Features

- **Static Question Ordering**: All students see questions in identical order
- **Immediate Feedback**: Instant answer validation with visual indicators
- **Rich Content Support**: Questions with images, explanations with text/images/videos
- **Dark/Light Mode**: User-preferred theme with persistent storage
- **Result Tracking**: Complete student performance analytics
- **Responsive Design**: Mobile-first, works on all devices
- **Secure API**: Google Apps Script backend with input validation
- **Performance Optimized**: Question caching, lazy loading, minimal API calls

## 📁 Project Structure

```
question-bank-app/
├── index.html              # Landing page
├── exam.html               # Examination interface
├── css/
│   ├── styles.css          # Main stylesheet
│   └── themes.css          # Dark/light theme definitions
├── js/
│   ├── api.js              # API communication layer
│   ├── ui.js               # UI management module
│   ├── exam.js             # Exam logic controller
│   └── landing.js          # Landing page interactions
├── backend/
│   └── Code.gs             # Google Apps Script backend
└── docs/
    ├── DEPLOYMENT.md       # Deployment instructions
    ├── TESTING.md          # Testing guide
    └── SAMPLE_DATA.md      # Sample question structure
```

## 🚀 Quick Start

### Prerequisites

- Google Account
- Web hosting (GitHub Pages, Netlify, Vercel, or any static host)
- Modern web browser
- Text editor (VS Code recommended)

### Installation

1. **Clone or Download** this repository

2. **Set up Google Sheet**:
   ```
   - Create a new Google Sheet
   - Note the Sheet ID from the URL
   - Create three sheets: "Questions", "Students", "Logs"
   ```

3. **Deploy Google Apps Script**:
   ```
   - Open your Google Sheet
   - Go to Extensions > Apps Script
   - Copy content from backend/Code.gs
   - Update SHEET_ID with your Sheet ID
   - Deploy as Web App
   - Copy the Web App URL
   ```

4. **Configure Frontend**:
   ```javascript
   // In js/api.js, update:
   BASE_URL: 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE'
   ```

5. **Deploy Frontend**:
   ```
   - Upload all files to your web host
   - Or use GitHub Pages (recommended)
   ```

6. **Test**:
   ```
   - Navigate to your deployed URL
   - Enter a student ID
   - Start the exam
   ```

## 📊 Google Sheet Structure

### Sheet 1: Questions

| Column | Type | Description | Required |
|--------|------|-------------|----------|
| id | Text | Unique question identifier | Yes |
| question_text | Text | The question content | Yes |
| option_a | Text | First option | Yes |
| option_b | Text | Second option | Yes |
| option_c | Text | Third option | Yes |
| correct_option | Text | Correct answer (a/b/c) | Yes |
| explanation_text | Text | Explanation content | No |
| explanation_media_url | URL | Image or YouTube URL | No |
| question_image_url | URL | Question diagram/chart | No |
| order | Number | Display order | Yes |

**Example Row**:
```
q1 | What is the maximum speed in Class D airspace? | 200 knots | 250 knots | 300 knots | a | The maximum speed... | | | 1
```

### Sheet 2: Students

| Column | Type | Description |
|--------|------|-------------|
| student_id | Text | Student identifier |
| name | Text | Student name (optional) |
| email | Text | Student email (optional) |
| exam_date | DateTime | Exam completion date |
| score | Number | Number of correct answers |
| percentage | Number | Score percentage |
| time_spent | Number | Time in seconds |
| status | Text | PASS/FAIL/COMPLETED |

### Sheet 3: Logs

| Column | Type | Description |
|--------|------|-------------|
| timestamp | DateTime | Log timestamp |
| student_id | Text | Student identifier |
| question_id | Text | Question identifier |
| selected_answer | Text | Answer selected (a/b/c) |
| correct | Boolean | Whether answer was correct |
| ip_address | Text | (Not available in Apps Script) |

## 🎨 Adding Questions

### Method 1: Manual Entry

1. Open your Google Sheet
2. Go to "Questions" sheet
3. Add a new row with all required fields
4. Ensure `order` field determines display sequence

### Method 2: Import from CSV

1. Prepare a CSV file with the correct structure
2. In Google Sheets: File > Import
3. Select your CSV file
4. Choose "Append to current sheet"

### Method 3: Apps Script Function

```javascript
// In Apps Script, run addSampleQuestions()
// Then modify the function to add your questions
```

## 🖼️ Adding Images and Videos

### Question Images

1. Upload image to a public CDN or use Google Drive
   - **Google Drive**: Share file > Get link > Copy link
   - **Imgur**: Upload > Copy direct link
   
2. Paste URL in `question_image_url` column

### Explanation Videos (YouTube)

1. Find your YouTube video
2. Copy the URL (either format works):
   - `https://www.youtube.com/watch?v=VIDEO_ID`
   - `https://youtu.be/VIDEO_ID`
3. Paste URL in `explanation_media_url` column

### Explanation Images

1. Upload image (same as question images)
2. Paste URL in `explanation_media_url` column

**Note**: The system automatically detects if media is a YouTube video or image.

## 🎯 Usage Guide

### For Students

1. Navigate to the landing page
2. Click "Start Examination"
3. Enter your Student ID
4. Answer questions in order
5. Click options to submit answers
6. Navigate using Previous/Next buttons
7. Submit exam when complete
8. View your results

### For Administrators

1. **View Results**: Check the "Students" sheet
2. **View Detailed Logs**: Check the "Logs" sheet
3. **Add Questions**: Update "Questions" sheet
4. **Export Data**: File > Download in Google Sheets
5. **Get Statistics**: Run `getStatistics()` in Apps Script

## 🔐 Security Features

- ✅ HTTPS-only communication
- ✅ Server-side input validation
- ✅ XSS protection via HTML escaping
- ✅ No sensitive data in frontend
- ✅ Sanitized database outputs
- ✅ POST-only API endpoints
- ✅ Error message sanitization

## ⚡ Performance Optimizations

- Question caching (5-minute TTL)
- Lazy image loading
- Minimal DOM manipulation
- Debounced API calls
- Efficient state management
- CSS animations over JavaScript
- Service Worker ready (optional)

## 🌐 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🐛 Troubleshooting

### "API not configured" Error

**Solution**: Update `BASE_URL` in `js/api.js` with your Apps Script Web App URL

### Questions Not Loading

**Solutions**:
1. Check Sheet ID in `backend/Code.gs`
2. Verify sheet is named "Questions" exactly
3. Check browser console for errors
4. Clear cache and reload

### Dark Mode Not Working

**Solution**: Check if themes.css is loaded and localStorage is enabled

### Answers Not Saving

**Solutions**:
1. Check Apps Script deployment status
2. Verify "Execute as: Me" in deployment settings
3. Check Apps Script logs for errors
4. Test API endpoint manually

## 🧪 Testing

See [TESTING.md](docs/TESTING.md) for comprehensive testing guide including:
- Unit test examples
- Integration testing
- Manual testing checklist
- Edge case scenarios

## 📚 Additional Documentation

- [DEPLOYMENT.md](docs/DEPLOYMENT.md) - Detailed deployment instructions
- [TESTING.md](docs/TESTING.md) - Testing strategies and examples
- [SAMPLE_DATA.md](docs/SAMPLE_DATA.md) - Sample questions and data

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 👨‍✈️ Credits

**Developed by Feras Alfarsi**
- Legal Counselor
- Commercial Pilot
- Ground Instructor
- Drone Pilot

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the documentation
3. Check the browser console for errors
4. Verify all configuration steps

## 🗺️ Roadmap

Planned features:
- [ ] Student authentication system
- [ ] Admin dashboard
- [ ] PDF export of results
- [ ] Analytics dashboard
- [ ] Question categories/tags
- [ ] Timed exams
- [ ] Question randomization (optional)
- [ ] Multi-language support

## ⚙️ System Requirements

**Backend**:
- Google Account
- Google Sheets access
- Google Apps Script (free)

**Frontend**:
- Static web hosting
- No server-side processing required
- < 1MB total file size

**Client**:
- Modern web browser
- JavaScript enabled
- LocalStorage enabled (for themes)
- Internet connection

---

**Version**: 1.0.0  
**Last Updated**: February 2024  
**Status**: Production Ready ✅
