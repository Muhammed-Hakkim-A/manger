# BK Construction Manager 🏗️

A modern, professional construction management web application built with vanilla JavaScript and Firebase. Manage your construction projects, team, materials, and tools all in one place.

## ✨ Features

### 🔐 Authentication
- Secure email/password authentication
- User registration and login
- Protected dashboard access

### 📊 Dashboard Overview
- Real-time statistics for projects, team, materials, and tools
- Recent projects overview
- Quick action buttons for common tasks
- Beautiful, responsive UI with white and blue color scheme

### 🏗️ Project Management
- Create and track multiple construction projects
- Monitor project progress with visual indicators
- Assign project managers
- Track project locations and status

### 👷 Team Management
- Add and manage team members
- Assign roles (Project Manager, Site Engineer, Supervisor, etc.)
- Track contact information
- Monitor team member status

### 📦 Materials Inventory
- Track construction materials and supplies
- Monitor quantities and pricing
- Manage suppliers
- Calculate total inventory value

### 🔨 Tools & Equipment
- Register and track tools and equipment
- Monitor tool status and availability
- Track tool locations
- Schedule maintenance

### 📈 Reports & Analytics
- Generate comprehensive reports
- Project progress reports
- Material usage tracking
- Team performance analytics
- Financial summaries

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A Firebase account (free tier works perfectly)
- Basic knowledge of Firebase console

### Installation

1. **Clone or download this project**
   ```bash
   cd C:\Users\Sozke\.gemini\antigravity\scratch\bk-construction-manager
   ```

2. **Set up Firebase**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add Project" or select an existing project
   - Enter project name (e.g., "BK Construction Manager")
   - Disable Google Analytics (optional for this project)
   - Click "Create Project"

3. **Enable Authentication**
   - In Firebase Console, go to "Authentication" → "Get Started"
   - Click on "Sign-in method" tab
   - Enable "Email/Password" provider
   - Click "Save"

4. **Create Firestore Database**
   - In Firebase Console, go to "Firestore Database" → "Create Database"
   - Choose "Start in test mode" (for development)
   - Select your preferred location
   - Click "Enable"

5. **Get Firebase Configuration**
   - In Firebase Console, go to Project Settings (gear icon)
   - Scroll down to "Your apps" section
   - Click the web icon `</>`
   - Register your app with a nickname (e.g., "BK Web App")
   - Copy the `firebaseConfig` object

6. **Update Firebase Configuration**
   - Open `firebase-config.js`
   - Replace the placeholder values with your Firebase config:
   ```javascript
   const firebaseConfig = {
       apiKey: "YOUR_API_KEY",
       authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
       projectId: "YOUR_PROJECT_ID",
       storageBucket: "YOUR_PROJECT_ID.appspot.com",
       messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
       appId: "YOUR_APP_ID"
   };
   ```

7. **Run the Application**
   - Simply open `index.html` in your web browser
   - Or use a local development server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js (if you have http-server installed)
   npx http-server
   ```
   - Navigate to `http://localhost:8000`

## 📱 Usage

### First Time Setup

1. **Create an Account**
   - Open the application
   - Click "Create New Account"
   - Enter your email and password (minimum 6 characters)
   - Click "Create Account"

2. **Sign In**
   - Enter your registered email and password
   - Click "Sign In"
   - You'll be redirected to the dashboard

### Using the Dashboard

#### Overview
- View statistics for all your projects, team, materials, and tools
- See recent projects at a glance
- Use quick action buttons for common tasks

#### Projects
- Click "Projects" in the sidebar
- View all your construction projects
- Click "New Project" to add a project (feature coming soon)
- Track progress with visual progress bars

#### Team
- Click "Team" in the sidebar
- View all team members
- Click "Add Member" to add new team members (feature coming soon)
- See roles, contact info, and status

#### Materials
- Click "Materials" in the sidebar
- View inventory of all materials
- Track quantities, prices, and suppliers
- Monitor total inventory value

#### Tools
- Click "Tools" in the sidebar
- View all tools and equipment
- Check availability and condition
- Track maintenance schedules

#### Reports
- Click "Reports" in the sidebar
- Generate various types of reports
- Export data for analysis

## 🎨 Design

The application features a modern, professional design with:
- **Primary Colors**: Blue gradient (#2563EB to #1E40AF)
- **Background**: Clean white (#FFFFFF) with light gray accents (#F9FAFB)
- **Typography**: Inter font family for modern, clean text
- **Animations**: Smooth transitions and micro-interactions
- **Responsive**: Works on desktop, tablet, and mobile devices

## 🔥 Firebase Structure

### Collections

#### `projects`
```javascript
{
  name: string,
  location: string,
  manager: string,
  status: 'active' | 'pending' | 'completed',
  progress: number (0-100),
  createdAt: timestamp
}
```

#### `team`
```javascript
{
  name: string,
  role: string,
  email: string,
  phone: string,
  status: string,
  createdAt: timestamp
}
```

#### `materials`
```javascript
{
  name: string,
  category: string,
  quantity: number,
  unit: string,
  price: number,
  supplier: string,
  createdAt: timestamp
}
```

#### `tools`
```javascript
{
  name: string,
  category: string,
  status: 'available' | 'in-use' | 'maintenance',
  condition: string,
  location: string,
  lastMaintenance: string,
  createdAt: timestamp
}
```

## 🆓 Free Deployment Options

### Option 1: Firebase Hosting (Recommended)

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**
   ```bash
   firebase login
   ```

3. **Initialize Firebase Hosting**
   ```bash
   firebase init hosting
   ```
   - Select your Firebase project
   - Set public directory to `.` (current directory)
   - Configure as single-page app: No
   - Don't overwrite index.html

4. **Deploy**
   ```bash
   firebase deploy --only hosting
   ```

5. **Access your app**
   - Your app will be live at: `https://YOUR_PROJECT_ID.web.app`

### Option 2: Netlify

1. Go to [Netlify](https://www.netlify.com/)
2. Sign up for free
3. Drag and drop your project folder
4. Your site will be live instantly!

### Option 3: Vercel

1. Go to [Vercel](https://vercel.com/)
2. Sign up for free
3. Import your project
4. Deploy with one click

### Option 4: GitHub Pages

1. Create a GitHub repository
2. Push your code
3. Go to Settings → Pages
4. Select branch and save
5. Your site will be live at: `https://username.github.io/repo-name`

## 🔒 Security Best Practices

### Firestore Security Rules

Update your Firestore security rules for production:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only authenticated users can read/write
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Firebase Authentication

- Always use HTTPS in production
- Enable email verification for new users
- Implement password reset functionality
- Consider adding multi-factor authentication

## 🛠️ Customization

### Changing Colors

Edit `styles.css` and update the CSS variables:

```css
:root {
    --primary-600: #2563EB;  /* Change to your brand color */
    --primary-700: #1D4ED8;
    /* ... other colors */
}
```

### Adding Features

The codebase is modular and easy to extend:
- Add new views in `index.html`
- Create rendering functions in `app.js`
- Add new Firestore collections as needed

## 📄 File Structure

```
bk-construction-manager/
├── index.html           # Main HTML file
├── styles.css          # All styles and design tokens
├── app.js              # Application logic and Firebase integration
├── firebase-config.js  # Firebase configuration
└── README.md          # This file
```

## 🐛 Troubleshooting

### "Firebase not defined" error
- Make sure you've updated `firebase-config.js` with your credentials
- Check that you're using a modern browser
- Try clearing browser cache

### Authentication not working
- Verify Email/Password is enabled in Firebase Console
- Check Firebase configuration is correct
- Look for errors in browser console (F12)

### Data not loading
- Ensure Firestore is created and rules allow access
- Check browser console for errors
- Verify you're signed in

### Deployment issues
- Make sure all files are uploaded
- Check that Firebase configuration is correct
- Verify hosting is enabled in Firebase Console

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review Firebase documentation
3. Check browser console for errors

## 🎯 Future Enhancements

- [ ] Complete CRUD operations for all entities
- [ ] File upload for project documents
- [ ] Real-time notifications
- [ ] Advanced reporting with charts
- [ ] Mobile app version
- [ ] Offline support with PWA
- [ ] Multi-language support
- [ ] Dark mode theme

## 📝 License

This project is free to use for personal and commercial purposes.

## 🙏 Credits

Built with:
- Vanilla JavaScript
- Firebase (Authentication & Firestore)
- Inter Font by Google Fonts
- Modern CSS3 features

---

**Made with ❤️ for BK Construction**

*Professional construction management made simple and accessible.*
