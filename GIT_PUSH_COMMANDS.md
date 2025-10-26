# Git Push Commands for SkillSwap Network

## 📋 Step-by-Step Instructions

### Step 1: Open Command Prompt or Git Bash
Navigate to your project folder:
```bash
cd C:\Users\EARNIKA\Desktop\fsd
```

### Step 2: Configure Git (First Time Only)
Replace with your actual email:
```bash
git config user.name "Earnika"
git config user.email "your-email@example.com"
```

### Step 3: Commit Your Changes
```bash
git commit -m "Initial commit: SkillSwap Network MERN application"
```

### Step 4: Rename Branch to Main
```bash
git branch -M main
```

### Step 5: Push to GitHub
```bash
git push -u origin main
```

---

## 🔐 GitHub Authentication

When prompted for credentials:
- **Username**: `Earnika`
- **Password**: Use a **Personal Access Token** (NOT your GitHub password)

### How to Create a Personal Access Token:

1. Go to: https://github.com/settings/tokens
2. Click **"Generate new token (classic)"**
3. Give it a name: `SkillSwap Network`
4. Select scopes:
   - ✅ **repo** (Full control of private repositories)
5. Click **"Generate token"**
6. **Copy the token immediately** (you won't see it again!)
7. Use this token as your password when pushing

---

## 🚨 Troubleshooting

### If "main" branch doesn't work:
Try pushing to "master" instead:
```bash
git push -u origin master
```

### If push is rejected (repository not empty):
```bash
git pull origin main --allow-unrelated-histories
git push -u origin main
```

### If you get authentication errors:
Make sure you're using a Personal Access Token, not your GitHub password.

### To check your remote:
```bash
git remote -v
```
Should show:
```
origin  https://github.com/Earnika/Skill-Swap.git (fetch)
origin  https://github.com/Earnika/Skill-Swap.git (push)
```

---

## ✅ What's Being Pushed

Your repository includes:
- ✅ Backend (Node.js + Express + MongoDB)
- ✅ Frontend (React + Vite + Tailwind)
- ✅ Server (existing project)
- ✅ Client (existing project)
- ✅ All documentation files
- ✅ Configuration files
- ❌ node_modules (empty - users will run npm install)
- ❌ .env files (only .env.example is pushed)

**Total Size**: ~5-10 MB (very manageable!)

---

## 📦 After Pushing

Once pushed successfully, others can clone and use:

```bash
# Clone the repository
git clone https://github.com/Earnika/Skill-Swap.git
cd Skill-Swap

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Install server dependencies
cd ../server
npm install

# Install client dependencies
cd ../client
npm install
```

---

## 🎯 Quick Copy-Paste (All Commands)

```bash
cd C:\Users\EARNIKA\Desktop\fsd
git config user.name "Earnika"
git config user.email "your-email@example.com"
git commit -m "Initial commit: SkillSwap Network MERN application"
git branch -M main
git push -u origin main
```

---

## 📝 Notes

- ✅ Git repository already initialized
- ✅ Remote already added (https://github.com/Earnika/Skill-Swap.git)
- ✅ All files already staged (git add . was done)
- ⏳ Ready to commit and push!

---

**Good luck with your push! 🚀**

If you encounter any issues, check the troubleshooting section above.
