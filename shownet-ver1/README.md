# 🎬 SHOWNET - Movie Ticketing System

A modern, responsive web application for movie ticket booking with AWS cloud integration. Built as a demonstration of full-stack web development and cloud services architecture.

![Status](https://img.shields.io/badge/status-active-success.svg)
![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

---

## 📋 Table of Contents
- [Features](#features)
- [Demo](#demo)
- [Technologies](#technologies)
- [Quick Start](#quick-start)
- [AWS Integration](#aws-integration)
- [Project Structure](#project-structure)
- [Usage](#usage)
- [Screenshots](#screenshots)
- [License](#license)

---

## ✨ Features

### Core Functionality
- 🎥 **Browse Movies** - View available movies with details, genres, and runtime
- 📅 **Select Showtimes** - Choose preferred date and time for movie screenings
- 💺 **Seat Booking** - Easy-to-use counter for selecting number of seats (1-10)
- 🎫 **QR Code Tickets** - Generate digital tickets with QR codes for cinema entry
- 👤 **User Authentication** - Simple username-based login system
- ↩️ **Cancel Bookings** - Ability to cancel and reset booking selections

### UI/UX Features
- 🎨 **Modern Design** - Clean, professional interface with custom color scheme
- 📱 **Fully Responsive** - Works seamlessly on desktop, tablet, and mobile
- 🌓 **Smooth Animations** - Toast notifications, loading spinners, and transitions
- ♿ **Accessible** - Keyboard navigation and screen reader friendly
- ⚡ **Fast & Lightweight** - Single HTML file, minimal dependencies

### Technical Features
- ☁️ **AWS Ready** - Fully integrated with AWS services (DynamoDB, RDS, S3, Lambda)
- 🔄 **Real-time Updates** - Dynamic content loading from cloud database
- 🔒 **Error Handling** - Comprehensive error modals with detailed debugging
- 🧪 **Demo Mode** - Works standalone without AWS for testing and development
- 📊 **Activity Logging** - All user actions logged to database

---

## 🎬 Demo

### Demo Mode
The application includes a demo mode that works without AWS integration:
1. Download `shownet.html`
2. Open in any modern web browser
3. Explore all features with sample data

### Live Demo
Coming soon! (Deploy to AWS S3 Static Website Hosting)

---

## 🛠 Technologies

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with Grid & Flexbox
- **JavaScript (ES6+)** - Vanilla JS, no frameworks
- **Google Fonts** - Raleway & Lato typography

### Backend (AWS Services)
Coming soon! 

### Design System
- **Primary Color**: `#FDFDFD` (Off-white)
- **Secondary Color**: `#A0A0A0` (Gray)
- **Accent Color**: `#1D3557` (Navy Blue)
- **Font Family**: Lato (body), Raleway Bold (logo)

---

## 🚀 Quick Start

### For End Users

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/shownet-ver1.git
   cd shownet-ver1
   ```

2. **Open in browser**
   ```bash
   # Simply open the HTML file
   open shownet.html  # macOS
   start shownet.html # Windows
   xdg-open shownet.html # Linux
   ```

3. **Start booking!**
   - Browse movies using arrow navigation
   - Login with any username
   - Select date, time, and number of seats
   - Click "Book Now" to generate your ticket

### For Developers

1. **Test UI locally**
   - File runs in demo mode by default
   - All features work with sample data
   - No server or dependencies required

2. **Integrate with AWS**
   - Follow the [AWS Integration Guide](AWS_INTEGRATION_GUIDE.md)
   - Configure API Gateway URL in the code
   - Deploy Lambda functions and databases
   - Update frontend API endpoint

3. **Deploy to production**
   ```bash
   # Upload to S3 bucket
   aws s3 cp shownet.html s3://your-bucket/index.html
   aws s3 website s3://your-bucket --index-document index.html
   ```

---

## ☁️ AWS Integration

This application is designed for seamless AWS integration. See the detailed [AWS Integration Guide](AWS_INTEGRATION_GUIDE.md) for:
- Complete architecture diagram
- Database schema definitions
- API endpoint specifications
- Lambda function implementations
- Step-by-step deployment instructions

### Required AWS Services
| Service | Purpose | Est. Cost (Free Tier) |
|---------|---------|----------------------|
| DynamoDB | Store movies, showtimes, bookings | $0/month |
| RDS MySQL | Activity logging | $0/month |
| S3 | Movie posters, QR codes | $0/month |
| Lambda | Business logic | $0/month |
| API Gateway | REST API | $0/month |

---

## 📁 Project Structure

```
shownet-ver1/
├── shownet.html              # Main application file (frontend + logic)
├── AWS_INTEGRATION_GUIDE.md  # Backend integration documentation
└── README.md                 # This file
```

### Single-File Architecture
The application uses a single HTML file containing:
- **HTML Structure** - Semantic markup for layout
- **CSS Styles** - Complete styling system
- **JavaScript Logic** - All application logic and AWS integration

**Benefits:**
- ✅ Easy deployment - just one file
- ✅ No build process required
- ✅ Works offline in demo mode
- ✅ Simple version control

---

## 📖 Usage

### User Flow

1. **Landing** → Application loads with demo movies
   
2. **Browse** → Use arrow buttons to navigate between movies
   ```
   ◄ Previous Movie | Movie Poster | Next Movie ►
   ```

3. **Login** → Enter username in header
   ```
   Welcome, Guest! [Username Input] [Login]
   ```

4. **Select Showtime**
   - Choose date from date picker (defaults to today)
   - Select time from dropdown (10 AM - 10 PM)

5. **Choose Seats**
   - Use arrows to increase/decrease seat count
   ```
   ◄ 2 ►  (Max 10 seats)
   ```

6. **Book Ticket**
   - Click "Book Now" button
   - QR code generates automatically
   - Ticket details display below

7. **View Ticket**
   - QR code + booking details
   - Present QR code at cinema entrance

8. **Cancel** (Optional)
   - Reset booking and start over

---

## 📸 Screenshots

### Desktop View
```
┌─────────────────────────────────────────────────┐
│ SHOWNET                    Welcome, John! 🔑    │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────────┐    ┌──────────────────────┐  │
│  │              │    │  Showtimes  | Seats  │  │
│  │    Movie     │    │  [Date] [Time]       │  │
│  │    Poster    │    │  ◄ 2 ►               │  │
│  │              │    │  [Cancel] [Book Now] │  │
│  └──────────────┘    │  ─────────────────── │  │
│   Movie Details      │  QR Code Ticket ✓    │  │
│                      └──────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### Mobile View
```
┌──────────────┐
│   SHOWNET    │
│ Welcome! 🔑  │
├──────────────┤
│              │
│  [Movie]     │
│   Poster     │
│              │
│  Details...  │
├──────────────┤
│  Showtimes   │
│  [Date/Time] │
├──────────────┤
│  Seats ◄2►   │
│ [Cancel][OK] │
├──────────────┤
│  QR Ticket   │
└──────────────┘
```

---

## 🎯 Key Features Explained

### 🎫 QR Code Generation
- Generated using free QR Server API in demo mode
- AWS integration uses Lambda to generate and store in S3
- Contains booking ID, movie, date, time, seats, user
- Cinema staff can scan to verify ticket

### 💾 Data Persistence
- **Demo Mode**: Data exists only in session
- **AWS Mode**: Saved to DynamoDB and RDS permanently
- All bookings logged with timestamps
- User activity tracked for analytics

### 🔔 Notifications
- **Success Toasts** (Green) - Bookings, logins
- **Error Modals** (Red) - Validation failures, API errors
- **Info Toasts** (Blue) - Cancellations, max seat warnings

### 🔄 Real-time Updates
- Available showtimes load dynamically
- Seat availability updates on selection
- Movies browsable with smooth transitions

---

## 📝 License

This project is licensed under the MIT License - see below for details.

```
MIT License

Copyright (c) 2026 SHOWNET

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

**Backend Integration**
- See [AWS Integration Guide](AWS_INTEGRATION_GUIDE.md) for API documentation

---

## 🙏 Acknowledgments

- **Google Fonts** - Raleway and Lato typography
- **QR Server** - Free QR code generation API (demo mode)
- **AWS Free Tier** - Cloud infrastructure

---

## 🐛 Known Issues

1. **Demo Mode QR Codes** - External API may have rate limits
2. **Date Picker** - Browser-dependent styling
3. **Offline Mode** - Requires internet for QR generation

For more issues, check the [Issues page](https://github.com/yourusername/shownet-ver1/issues).

---

## 📊 Project Stats

- **Languages**: HTML, CSS, JavaScript
- **Lines of Code**: ~1,200
- **File Size**: ~55 KB

---

<div align="center">

**⭐ Star this repo if you find it helpful!**

Made with ❤️ for CPTECH30

[⬆ Back to Top](#-shownet---movie-ticketing-system)

</div>
