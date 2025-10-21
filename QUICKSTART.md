# SkillSwap Network - Quick Start Guide 🚀

Get your SkillSwap Network up and running in 5 minutes!

## Prerequisites Checklist

- [ ] Node.js (v16+) installed
- [ ] MongoDB installed and running
- [ ] Git installed
- [ ] Code editor (VS Code recommended)

## Step-by-Step Setup

### 1️⃣ Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (open new terminal)
cd frontend
npm install
```

### 2️⃣ Configure Environment Variables

**Backend** - Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skillswap_network
JWT_SECRET=my_super_secret_jwt_key_12345
NODE_ENV=development
```

**Frontend** - Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3️⃣ Start MongoDB

```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 4️⃣ Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
✅ Backend running on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
✅ Frontend running on http://localhost:3000

### 5️⃣ Test the Application

1. Open http://localhost:3000 in your browser
2. Click "Sign Up" to create an account
3. You'll receive 10 free time credits!
4. Add your first skill
5. Browse and book skills from others

## 🎯 First Steps After Setup

### Create Your First User
- Navigate to http://localhost:3000/register
- Fill in your details
- You'll get 10 time credits automatically

### Add Your First Skill
- Go to Dashboard
- Click "Add Skill"
- Fill in skill details
- Start earning credits!

### Test the Booking Flow
1. Create a second user account (use incognito/private window)
2. Browse skills from the first user
3. Book a session
4. Switch back to first user
5. Confirm the booking
6. Mark as complete
7. Add a review

## 🔍 Verify Installation

### Check Backend
Visit http://localhost:5000 - You should see:
```json
{
  "message": "Welcome to SkillSwap Network API",
  "version": "1.0.0"
}
```

### Check Frontend
Visit http://localhost:3000 - You should see the landing page

### Check MongoDB Connection
Backend terminal should show:
```
✅ MongoDB Connected Successfully
🚀 Server running on port 5000
```

## 🐛 Common Issues & Solutions

### MongoDB Connection Failed
```bash
# Check if MongoDB is running
mongosh

# If not, start it
net start MongoDB  # Windows
brew services start mongodb-community  # macOS
```

### Port Already in Use
```bash
# Change PORT in backend/.env to 5001
PORT=5001

# Update frontend/.env
VITE_API_URL=http://localhost:5001/api
```

### Dependencies Installation Failed
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### Frontend Not Loading
```bash
# Check if backend is running
# Verify VITE_API_URL in frontend/.env
# Clear browser cache
```

## 📝 Sample Test Data

### Test User 1
```
Email: alice@test.com
Password: password123
Name: Alice Johnson
Location: San Francisco, CA
```

### Test User 2
```
Email: bob@test.com
Password: password123
Name: Bob Smith
Location: New York, NY
```

### Sample Skills
1. **Web Development with React**
   - Category: Programming
   - Level: Intermediate
   - Duration: 60 minutes

2. **Spanish Conversation Practice**
   - Category: Language
   - Level: Beginner
   - Duration: 45 minutes

3. **Photography Basics**
   - Category: Photography
   - Level: Beginner
   - Duration: 90 minutes

## 🎓 Learning Path

1. ✅ Setup and run the application
2. ✅ Create user accounts
3. ✅ Add skills
4. ✅ Browse and search skills
5. ✅ Create bookings
6. ✅ Manage bookings (confirm/complete)
7. ✅ Add reviews
8. ✅ Update profile

## 📚 Next Steps

- Read the full [README_SKILLSWAP.md](./README_SKILLSWAP.md)
- Explore the API documentation
- Customize the UI with Tailwind CSS
- Add more features (messaging, notifications, etc.)
- Deploy to production

## 🆘 Need Help?

- Check the main README for detailed documentation
- Review the API endpoints in the README
- Check backend/frontend specific READMEs
- Open an issue on GitHub

## 🎉 Success!

If you can:
- ✅ Register a new user
- ✅ Login successfully
- ✅ Create a skill
- ✅ View skills list
- ✅ Book a skill

**Congratulations! Your SkillSwap Network is fully functional!** 🎊

---

**Happy Coding! 💻✨**
