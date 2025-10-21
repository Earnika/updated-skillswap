# SkillSwap Network - Frontend

React frontend for SkillSwap Network built with Vite and Tailwind CSS.

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Configuration

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## 📁 Project Structure

```
frontend/
├── public/          # Static assets
├── src/
│   ├── components/  # Reusable components
│   ├── context/     # React context (Auth)
│   ├── pages/       # Page components
│   ├── services/    # API services
│   ├── utils/       # Helper functions
│   ├── App.jsx      # Main app component
│   ├── main.jsx     # Entry point
│   └── index.css    # Global styles
├── index.html
├── vite.config.js
└── tailwind.config.js
```

## 🎨 Pages

- **Home** - Landing page with features
- **Login** - User authentication
- **Register** - New user registration
- **Dashboard** - User dashboard with stats
- **Skills** - Browse all skills
- **SkillDetail** - View skill details and book
- **CreateSkill** - Add new skill
- **Bookings** - Manage bookings
- **Profile** - User profile management

## 🔧 Components

### Navbar
Navigation bar with authentication state

### SkillCard
Reusable card component for displaying skills

### PrivateRoute
Protected route wrapper for authenticated users

## 🌐 Services

### api.js
Axios instance with interceptors

### authService.js
Authentication API calls

### skillService.js
Skill management API calls

### bookingService.js
Booking management API calls

## 🎯 Context

### AuthContext
Global authentication state management
- User data
- Login/logout functions
- Authentication status

## 🎨 Styling

Built with Tailwind CSS:
- Responsive design
- Custom color palette
- Utility classes
- Custom components in `index.css`

### Custom Classes
- `.btn-primary` - Primary button
- `.btn-secondary` - Secondary button
- `.btn-outline` - Outline button
- `.input-field` - Form input
- `.card` - Card container

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: sm, md, lg, xl
- Hamburger menu for mobile
- Adaptive layouts

## 🔒 Authentication Flow

1. User logs in/registers
2. Token stored in localStorage
3. Token added to API requests
4. Protected routes check authentication
5. Auto-logout on 401 errors

## 🛠️ Development

### Hot Module Replacement
Vite provides instant HMR for fast development

### ESLint
Code linting configured for React

### Environment Variables
Access with `import.meta.env.VITE_*`

## 📦 Dependencies

### Core
- react
- react-dom
- react-router-dom

### HTTP
- axios

### UI
- tailwindcss
- lucide-react (icons)

### Dev
- vite
- @vitejs/plugin-react
- autoprefixer
- postcss

## 🚀 Deployment

### Build

```bash
npm run build
```

This creates a `dist` folder ready for deployment.

### Deploy to Vercel

```bash
vercel deploy
```

### Deploy to Netlify

```bash
netlify deploy --prod
```

## 🎯 Features

- User authentication
- Skill browsing and search
- Skill creation and management
- Booking system
- Profile management
- Responsive design
- Loading states
- Error handling
- Form validation

## 🐛 Troubleshooting

### API Connection Issues
Check `VITE_API_URL` in `.env`

### Build Errors
Clear node_modules and reinstall:
```bash
rm -rf node_modules
npm install
```

### Styling Issues
Rebuild Tailwind:
```bash
npm run build
```
