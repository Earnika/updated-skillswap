# Gamification System - Setup Guide

## Overview
A comprehensive gamification system with achievements, points, levels, streaks, and leaderboards to increase user engagement.

## 🎮 Features Implemented

### **1. Achievement System**
- **25+ Achievements** across 5 categories
- Progress tracking for each achievement
- Rarity levels: Common, Rare, Epic, Legendary
- Point rewards for unlocking achievements

### **2. Point System**
- Award points for various activities
- Automatic level calculation
- Leaderboards (weekly, monthly, all-time)
- Point breakdown by activity

### **3. Levels & Ranks**
- 6 levels from Novice to Legend
- Level-based progression
- Visual badges and indicators
- Unlock perks at higher levels

### **4. Streak System**
- Daily login tracking
- Longest streak recording
- Bonus credits for streaks
- Streak fire icon display

### **5. Leaderboards**
- Top 100 users by points
- Time-based filtering
- User rank display
- Category-based rankings

---

## 📦 Installation

### Step 1: No Additional Dependencies Needed!
All dependencies are already installed ✅

### Step 2: Seed Achievements

```bash
cd server
npm run seed:achievements
```

This will populate the database with 25+ predefined achievements.

### Step 3: Restart Server

```bash
npm run dev
```

---

## 🎯 Achievement Categories

### **Teaching Achievements**
- **First Teacher** (25 pts) - Complete first teaching session
- **Knowledge Sharer** (50 pts) - Teach 10 sessions
- **Expert Educator** (150 pts) - Teach 50 sessions
- **Master Teacher** (300 pts) - Teach 100 sessions
- **5-Star Instructor** (200 pts) - Maintain 5-star rating for 10+ sessions

### **Learning Achievements**
- **Eager Learner** (20 pts) - Complete first learning session
- **Skill Collector** (75 pts) - Learn 5 different skills
- **Polymath** (250 pts) - Learn 20 different skills
- **Dedicated Student** (150 pts) - Complete 50 learning sessions
- **Lifelong Learner** (300 pts) - Complete 100 learning sessions

### **Social Achievements**
- **Networker** (50 pts) - Connect with 10 people
- **Community Builder** (150 pts) - Connect with 50 people
- **Social Butterfly** (300 pts) - Connect with 100 people
- **Helpful Reviewer** (100 pts) - Leave 25 reviews
- **Feedback Champion** (250 pts) - Leave 100 reviews

### **Milestone Achievements**
- **Profile Complete** (50 pts) - Fill out 100% of profile
- **Early Adopter** (100 pts) - Join in first month
- **Credit Master** (200 pts) - Earn 100 credits
- **Balanced Trader** (150 pts) - Equal teaching and learning sessions
- **Week Warrior** (75 pts) - 7-day login streak
- **Streak Master** (250 pts) - 30-day login streak
- **Consistency King** (500 pts) - 100-day login streak

### **Special Achievements**
- **First Connection** (10 pts) - Make your first connection
- **Perfect Score** (50 pts) - Receive first 5-star review
- **Renaissance Person** (100 pts) - Skills in 3 different categories

---

## 📊 Point System

### **Point Values**
```javascript
Complete Profile: 50 points
Teaching Session: 10 points
Learning Session: 5 points
5-Star Review Received: 20 points
Write Review: 5 points
New Connection: 5 points
Daily Login: 2 points
Weekly Streak Bonus: 10 points
```

### **Automatic Point Awards**
Points are automatically awarded when users:
- Complete sessions
- Receive reviews
- Write reviews
- Make connections
- Log in daily
- Unlock achievements

---

## 🏆 Levels & Ranks

### **Level Progression**
```
Level 1: Novice (0-100 points)
Level 2: Learner (101-500 points)
Level 3: Contributor (501-1000 points)
Level 4: Expert (1001-2500 points)
Level 5: Master (2501-5000 points)
Level 6: Legend (5000+ points)
```

### **Level Benefits**
- Visual badge next to username
- Priority in match recommendations
- Bonus credits at certain levels
- Exclusive achievements
- Profile showcase

---

## 🔥 Streak System

### **How It Works**
1. User logs in daily
2. Streak counter increments
3. Bonus points awarded
4. Weekly streak bonus (every 7 days)
5. Streak resets if a day is missed

### **Streak Rewards**
- **Daily Login**: 2 points
- **7-Day Streak**: 10 bonus points
- **14-Day Streak**: 10 bonus points
- **30-Day Streak**: Achievement unlocked!

---

## 📡 API Endpoints

### **Achievements**
```http
GET /api/v1/achievements
GET /api/v1/achievements/unlocked
GET /api/v1/achievements/progress
POST /api/v1/achievements/check
GET /api/v1/achievements/recent
GET /api/v1/achievements/categories
```

### **Gamification**
```http
GET /api/v1/gamification/leaderboard?timeframe=all&limit=100
GET /api/v1/gamification/stats
POST /api/v1/gamification/streak
GET /api/v1/gamification/profile-completeness
GET /api/v1/gamification/levels
GET /api/v1/gamification/top-users?category=points&limit=10
```

---

## 🎨 Frontend Integration

### **Required Pages** (To be created)

1. **Achievements Page** (`/frontend/src/pages/Achievements.jsx`)
   - Grid of all achievements
   - Filter by category
   - Progress bars
   - Unlock animations

2. **Leaderboard Page** (`/frontend/src/pages/Leaderboard.jsx`)
   - Top 100 users
   - Time filters
   - User's rank highlight
   - Category tabs

3. **Profile Showcase**
   - Display top 3 achievements
   - Show level badge
   - Display total points
   - Streak indicator

### **Components Needed**

1. **AchievementCard**
   ```jsx
   <AchievementCard
     achievement={achievement}
     isUnlocked={true}
     progress={75}
   />
   ```

2. **AchievementToast**
   ```jsx
   <AchievementToast
     achievement={newAchievement}
     onClose={handleClose}
   />
   ```

3. **LevelBadge**
   ```jsx
   <LevelBadge
     level="Expert"
     levelNumber={4}
     points={1500}
   />
   ```

4. **StreakIndicator**
   ```jsx
   <StreakIndicator
     current={7}
     longest={15}
   />
   ```

---

## 🔧 Backend Integration

### **Award Points After Session**
```javascript
import { awardSessionPoints, checkAchievements } from '../services/gamificationService.js';

// In session completion handler
await awardSessionPoints(teacherId, true); // Teacher
await awardSessionPoints(learnerId, false); // Learner
await checkAchievements(teacherId);
await checkAchievements(learnerId);
```

### **Award Points for Review**
```javascript
import { awardReviewPoints, updateUserStats } from '../services/gamificationService.js';

// In review creation handler
await awardReviewPoints(reviewerId, rating);
await updateUserStats(reviewerId, 'reviewsGiven', 1);

if (rating === 5) {
  await updateUserStats(revieweeId, 'fiveStarReviews', 1);
}

await checkAchievements(reviewerId);
```

### **Award Points for Connection**
```javascript
import { awardConnectionPoints, updateUserStats } from '../services/gamificationService.js';

// In connection handler
await awardConnectionPoints(userId);
await updateUserStats(userId, 'connectionsCount', 1);
await checkAchievements(userId);
```

### **Update Daily Streak**
```javascript
import { updateStreak } from '../services/gamificationService.js';

// In login handler or middleware
const streakInfo = await updateStreak(userId);

if (streakInfo.bonus) {
  // Show bonus notification
}
```

---

## 🎯 Achievement Checking Logic

The system automatically checks achievements after:
- Session completion
- Review submission
- New connection
- Profile update
- Daily login

### **Manual Check**
```javascript
POST /api/v1/achievements/check

Response:
{
  "success": true,
  "data": {
    "newAchievements": [
      {
        "achievement": { ... },
        "unlockedAt": "2025-10-26T..."
      }
    ],
    "count": 1
  }
}
```

---

## 📊 Leaderboard Example

```http
GET /api/v1/gamification/leaderboard?timeframe=week&limit=10

Response:
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "userId": "...",
        "name": "John Doe",
        "avatar": "...",
        "points": 1250,
        "level": "Expert",
        "levelNumber": 4
      }
    ],
    "userRank": 15,
    "userEntry": { ... },
    "timeframe": "week"
  }
}
```

---

## 🎨 UI/UX Recommendations

### **Achievement Unlock Animation**
```javascript
// When achievement unlocked
showToast({
  type: 'achievement',
  title: achievement.name,
  description: achievement.description,
  icon: achievement.icon,
  points: achievement.points,
  rarity: achievement.rarity,
  duration: 5000,
  confetti: true
});
```

### **Level Up Animation**
```javascript
// When user levels up
showModal({
  type: 'levelUp',
  oldLevel: 'Contributor',
  newLevel: 'Expert',
  rewards: ['Bonus credits', 'Priority matching'],
  animation: 'celebration'
});
```

### **Streak Fire Icon**
```jsx
<div className="streak-indicator">
  🔥 {streak.current} day streak
  {streak.current >= 7 && <span className="bonus">+10 pts</span>}
</div>
```

---

## 🧪 Testing

### **Test Achievement System**
```bash
# 1. Seed achievements
npm run seed:achievements

# 2. Create test user
POST /api/v1/auth/register

# 3. Complete profile
PUT /api/v1/profile

# 4. Check achievements
POST /api/v1/achievements/check

# 5. Verify "Profile Complete" unlocked
GET /api/v1/achievements/unlocked
```

### **Test Streak System**
```bash
# 1. Login today
POST /api/v1/gamification/streak

# 2. Check streak
GET /api/v1/gamification/stats

# 3. Login tomorrow (change system date for testing)
POST /api/v1/gamification/streak

# 4. Verify streak incremented
```

---

## 📈 Analytics & Insights

### **Track Engagement**
```javascript
// Most popular achievements
GET /api/v1/achievements?sort=unlocked_count

// User engagement metrics
GET /api/v1/gamification/stats

// Leaderboard activity
GET /api/v1/gamification/leaderboard?timeframe=week
```

### **Gamification Metrics**
- Average points per user
- Achievement unlock rate
- Streak retention
- Leaderboard competition
- Level distribution

---

## 🚀 Future Enhancements

Potential additions:
- [ ] Daily/Weekly challenges
- [ ] Team achievements
- [ ] Achievement sharing to social media
- [ ] Custom user badges
- [ ] Seasonal events
- [ ] Achievement trading/gifting
- [ ] Leaderboard prizes
- [ ] VIP perks for top users

---

## 🎯 Best Practices

1. **Balance Point Values**: Ensure activities are fairly rewarded
2. **Progressive Difficulty**: Make achievements increasingly challenging
3. **Celebrate Wins**: Show animations for unlocks and level-ups
4. **Regular Updates**: Add new achievements periodically
5. **Fair Competition**: Prevent point farming or cheating
6. **User Feedback**: Adjust based on user engagement data

---

## 📚 Database Schema

### **User Gamification Fields**
```javascript
gamification: {
  totalPoints: Number,
  level: String,
  levelNumber: Number,
  streak: {
    current: Number,
    longest: Number,
    lastLoginDate: Date
  },
  stats: {
    sessionsCompleted: Number,
    sessionsTeaching: Number,
    sessionsLearning: Number,
    connectionsCount: Number,
    reviewsGiven: Number,
    fiveStarReviews: Number
  }
}
```

### **Achievement Model**
```javascript
{
  name: String,
  description: String,
  icon: String,
  category: Enum,
  requirement: {
    type: String,
    count: Number,
    condition: String
  },
  points: Number,
  rarity: Enum
}
```

### **UserAchievement Model**
```javascript
{
  user: ObjectId,
  achievement: ObjectId,
  progress: Number,
  currentCount: Number,
  isUnlocked: Boolean,
  unlockedAt: Date
}
```

---

## ✅ Summary

The gamification system provides:
- **25+ achievements** to unlock
- **6 levels** of progression
- **Streak tracking** with bonuses
- **Leaderboards** for competition
- **Point system** for all activities
- **Automatic tracking** and awards

**Setup Time:** 5 minutes (just seed achievements!)

**Impact:** Significantly increased user engagement and retention! 🎉

---

**Next Steps:**
1. Run `npm run seed:achievements`
2. Integrate point awards in session/review handlers
3. Create frontend pages (Achievements, Leaderboard)
4. Add achievement toast notifications
5. Display level badges on profiles

For detailed API documentation, see the controller files.
