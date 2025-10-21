# React Router Setup - SkillSwap Network

## ✅ Installation Required

Before running the app, install React Router:

```bash
cd client
npm install react-router-dom
```

## 📁 File Structure

```
client/src/
├── App.jsx                          # Main routing configuration
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx              # Navigation bar with auth state
│   │   ├── Footer.jsx              # Footer with links
│   │   └── Layout.jsx              # Layout wrapper (Navbar + Content + Footer)
│   └── auth/
│       └── PrivateRoute.jsx        # Protected route wrapper
└── pages/
    ├── LandingPage.jsx             # Home/Landing page
    ├── Login.jsx                   # Login page
    ├── Register.jsx                # Registration page
    ├── Dashboard.jsx               # User dashboard (protected)
    ├── Matches.jsx                 # Find matches (protected)
    ├── Sessions.jsx                # My sessions (protected)
    ├── Profile.jsx                 # User profile view (protected)
    └── EditProfile.jsx             # Edit profile (protected)
```

## 🛣️ Route Structure

### Public Routes
| Path | Component | Description |
|------|-----------|-------------|
| `/` | LandingPage | Home page with hero, features, CTA |
| `/login` | Login | User login form |
| `/register` | Register | User registration form |

### Protected Routes (Require Authentication)
| Path | Component | Description |
|------|-----------|-------------|
| `/dashboard` | Dashboard | User dashboard with stats |
| `/matches` | Matches | Find and browse matches |
| `/sessions` | Sessions | View and manage sessions |
| `/profile/:userId` | Profile | View user profile |
| `/profile/edit` | EditProfile | Edit own profile |

## 🎨 Design System

### Color Scheme
- **Primary**: Indigo/Purple gradient (`from-indigo-600 to-purple-600`)
- **Accent**: Teal (`teal-500`, `teal-600`)
- **Background**: Slate gray (`slate-50`, `slate-900`)
- **Success**: Emerald
- **Warning**: Amber
- **Error**: Red

### Components

#### Navbar
- **Desktop**: Logo, navigation links, auth buttons/user menu
- **Mobile**: Hamburger menu with slide-down navigation
- **Features**:
  - Sticky top navigation
  - User dropdown menu (Profile, Settings, Logout)
  - Conditional rendering based on auth state
  - Gradient logo and brand

#### Footer
- **Sections**: Brand, Quick Links, Legal, Social Media
- **Features**:
  - Dark gradient background
  - Social media icons with hover effects
  - Responsive grid layout
  - Copyright and attribution

#### Layout
- Wraps all routes with Navbar and Footer
- Uses `<Outlet />` for nested routes
- Min-height screen with flex layout

#### PrivateRoute
- Checks authentication state
- Shows loading spinner while checking auth
- Redirects to `/login` if not authenticated
- Preserves intended destination in location state

## 🔐 Authentication Integration

### TODO: Connect to Auth Context

Currently, the components use placeholder values:

```javascript
// In Navbar.jsx and PrivateRoute.jsx
const isAuthenticated = false; // TODO: Get from auth context
const user = null; // TODO: Get from auth context
```

### Steps to Integrate:

1. **Create Auth Context** (`src/context/AuthContext.jsx`):
```javascript
import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored token and validate
    const token = localStorage.getItem('token');
    if (token) {
      // Validate token and fetch user data
      fetchUserData(token);
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    // API call to login
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    localStorage.setItem('token', data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
```

2. **Wrap App with AuthProvider** (`src/main.jsx`):
```javascript
import { AuthProvider } from './context/AuthContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
```

3. **Update Components**:

**Navbar.jsx**:
```javascript
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  // ... rest of component
};
```

**PrivateRoute.jsx**:
```javascript
import { useAuth } from '../../context/AuthContext';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  // ... rest of component
};
```

**Login.jsx**:
```javascript
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (error) {
      setErrors({ submit: error.message });
    }
  };
  // ... rest of component
};
```

## 🎯 Features Implemented

### Navbar
- ✅ Responsive design (mobile hamburger menu)
- ✅ Conditional navigation based on auth state
- ✅ User dropdown menu with profile/logout
- ✅ Gradient logo and branding
- ✅ Sticky top positioning
- ✅ Smooth transitions and hover effects

### Footer
- ✅ Multi-column responsive layout
- ✅ Social media links with icons
- ✅ Quick links and legal links
- ✅ Dark gradient background
- ✅ Copyright and attribution

### Pages

#### LandingPage
- ✅ Hero section with gradient background
- ✅ Stats showcase (users, sessions, skills, rating)
- ✅ Features grid with icons
- ✅ How it works (3-step process)
- ✅ Call-to-action sections
- ✅ Wave divider SVG

#### Login
- ✅ Email and password fields with icons
- ✅ Show/hide password toggle
- ✅ Remember me checkbox
- ✅ Forgot password link
- ✅ Form validation with error messages
- ✅ Loading state with spinner
- ✅ Link to registration

#### Register
- ✅ Name, email, password, confirm password fields
- ✅ Show/hide password toggle
- ✅ Form validation (email format, password match)
- ✅ Loading state with spinner
- ✅ Link to login

#### Dashboard
- ✅ Stats cards (matches, sessions, skills, credits)
- ✅ Quick actions section
- ✅ Recent activity placeholder
- ✅ Gradient stat card icons

#### Protected Pages (Matches, Sessions, Profile, EditProfile)
- ✅ Basic layout with placeholders
- ✅ Ready for feature implementation

## 🚀 Running the App

1. **Install dependencies**:
```bash
cd client
npm install
npm install react-router-dom lucide-react
```

2. **Start development server**:
```bash
npm run dev
```

3. **Access the app**:
```
http://localhost:5173
```

## 🧪 Testing Routes

### Public Routes (No Auth Required)
- Visit `http://localhost:5173/` - Landing page
- Visit `http://localhost:5173/login` - Login page
- Visit `http://localhost:5173/register` - Register page

### Protected Routes (Will Redirect to Login)
- Visit `http://localhost:5173/dashboard` - Redirects to login
- Visit `http://localhost:5173/matches` - Redirects to login
- Visit `http://localhost:5173/sessions` - Redirects to login

### After Implementing Auth
Once you implement the auth context and login functionality:
1. Register a new account or login
2. Access protected routes
3. See user menu in navbar
4. Test logout functionality

## 📝 Next Steps

1. **Implement Auth Context**:
   - Create `AuthContext.jsx`
   - Connect to backend API
   - Store JWT token
   - Fetch user data

2. **Build Out Pages**:
   - Matches page with user cards
   - Sessions page with calendar
   - Profile page with user info
   - Edit profile with form

3. **Add API Integration**:
   - Create axios instance
   - Add API service files
   - Connect forms to backend

4. **Enhance UI**:
   - Add loading skeletons
   - Add toast notifications
   - Add modal components
   - Add form components

5. **Add Features**:
   - Search functionality
   - Filters and sorting
   - Pagination
   - Real-time notifications

## 🎨 Tailwind Classes Used

### Gradients
- `bg-gradient-to-br from-indigo-600 to-purple-600`
- `bg-gradient-to-r from-indigo-400 to-purple-400`
- `bg-gradient-to-br from-teal-500 to-cyan-500`

### Shadows
- `shadow-lg` - Large shadow
- `shadow-xl` - Extra large shadow
- `shadow-2xl` - 2X large shadow

### Transitions
- `transition-all duration-200`
- `transition-colors duration-200`
- `hover:scale-105`

### Responsive
- `sm:` - Small screens (640px+)
- `md:` - Medium screens (768px+)
- `lg:` - Large screens (1024px+)

## 🐛 Troubleshooting

### Issue: Routes not working
**Solution**: Ensure `react-router-dom` is installed and `BrowserRouter` wraps the app.

### Issue: Navbar not showing
**Solution**: Check that `Layout` component is wrapping routes correctly.

### Issue: Protected routes accessible without auth
**Solution**: Verify `PrivateRoute` component is checking `isAuthenticated` correctly.

### Issue: Styles not applying
**Solution**: Ensure Tailwind CSS is configured and imported in `main.jsx`.

### Issue: Icons not showing
**Solution**: Install `lucide-react`: `npm install lucide-react`

## 📚 Resources

- [React Router Documentation](https://reactrouter.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)

---

**Status**: ✅ Routing setup complete and ready for development
**Last Updated**: October 20, 2025
