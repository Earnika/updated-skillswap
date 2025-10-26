# Profile System Documentation

## Overview
Comprehensive user profile viewing and editing system with optimistic UI updates, profile completion tracking, and responsive design.

## Features Implemented

### 1. Profile View Page (`/profile` and `/profile/:userId`)

#### Sections:
- **Profile Header**
  - Large avatar with gradient background
  - Name, location, rating, and review count
  - Time credits (own profile only)
  - Stats cards: Time Credits, Skills Offered, Sessions Completed
  - Compatibility score badge (when viewing other users)
  - Action buttons: "Edit Profile" (own) or "Request Session" (others)

- **About Me**
  - Bio/description section

- **Skills I Teach**
  - Grid of skill cards with:
    - Title, category, experience level
    - Years of experience
    - Rating (if available)
  - Empty state when no skills

- **Skills I Want to Learn**
  - Grid of learning interest cards
  - Simple display with category badges

- **Availability Calendar**
  - Interactive weekly schedule viewer
  - Read-only mode showing user's available time slots
  - Visual summary of weekly availability

- **Recent Reviews**
  - List of reviews with:
    - Reviewer avatar and name
    - Star rating (1-5)
    - Comment text
    - Date posted
  - Empty state when no reviews

- **Sidebar (Right Column)**
  - Contact card (for other users)
    - Send Message button
    - Email display
  - Achievements/Badges section
  - Member Info:
    - Member since date
    - Response time
    - Last active

### 2. Edit Profile Page (`/profile/edit`)

#### Tabbed Interface:

**Tab 1: Basic Info**
- Avatar upload (drag-drop or click)
  - Image preview
  - File validation (type, size)
  - Loading state
- Full name input
- Location input
- Bio textarea with character count
- Save button with loading state

**Tab 2: Skills Offered**
- Add/Edit skill form:
  - Skill title
  - Category dropdown (10 categories)
  - Experience level (Beginner/Intermediate/Advanced/Expert)
  - Years of experience
  - Description
- Grid display of existing skills
- Edit and delete actions on each skill card
- Confirmation dialog for deletion
- Empty state

**Tab 3: Skills Wanted**
- Simple input with "Add" button
- Enter key support
- List of added skills with delete buttons
- Save button to persist changes
- Empty state

**Tab 4: Availability**
- Interactive weekly calendar
- Day selector tabs
- Time slot grid (24 hours)
- Click to toggle availability
- "Select All" / "Clear All" per day
- Weekly summary showing total slots
- Save button

#### Features:
- **Profile Completion Progress Bar**
  - Tracks 7 completion criteria:
    1. Name filled
    2. Bio (20+ characters)
    3. Location filled
    4. Avatar uploaded
    5. At least one skill offered
    6. At least one skill wanted
    7. Availability set
  - Real-time percentage calculation
  - Visual progress bar in header

- **Notifications**
  - Success/error messages
  - Auto-dismiss after 5 seconds
  - Icon indicators (CheckCircle/AlertCircle)

- **Optimistic UI Updates**
  - Immediate UI feedback before API response
  - Smooth transitions and animations

### 3. Reusable Components

#### `AvatarUpload.jsx`
- Drag-and-drop file upload
- Click to browse
- Image preview
- File validation (type, size < 5MB)
- Loading spinner during upload
- Remove button
- Hover effects

#### `AvailabilityPicker.jsx`
- Day selector tabs with slot counts
- 24-hour time slot grid
- Toggle individual slots
- Select/Clear all for a day
- Weekly summary statistics
- Read-only mode for viewing
- Responsive grid layout

#### `ProfileSkillCard.jsx`
- Displays skill information
- Category and level badges with color coding
- Years of experience indicator
- Rating display
- Edit/Delete action buttons (optional)
- Supports both "offered" and "wanted" types
- Responsive design

### 4. Services

#### `profileService.js`
API methods for:
- `getProfile(userId)` - Get any user's profile
- `getMyProfile()` - Get current user's profile
- `updateProfile(data)` - Update profile info
- `uploadAvatar(formData)` - Upload avatar image
- `getSkillsOffered(userId)` - Get user's skills
- `addSkillOffered(skillData)` - Add new skill
- `updateSkillOffered(skillId, data)` - Update skill
- `deleteSkillOffered(skillId)` - Delete skill
- `addSkillWanted(skillData)` - Add learning interest
- `deleteSkillWanted(skillId)` - Remove learning interest
- `updateAvailability(data)` - Update weekly schedule
- `getReviews(userId, limit)` - Get user reviews
- `getProfileCompletion()` - Calculate completion %
- `getCompatibilityScore(userId)` - Get match score

## Routes

```javascript
/profile              // View own profile
/profile/:userId      // View another user's profile
/profile/edit         // Edit own profile
```

## Usage Examples

### Viewing a Profile
```javascript
// Navigate to own profile
<Link to="/profile">My Profile</Link>

// Navigate to another user's profile
<Link to={`/profile/${userId}`}>View Profile</Link>
```

### Editing Profile
```javascript
// From profile page
<Link to="/profile/edit">Edit Profile</Link>
```

### Using Components

#### AvatarUpload
```jsx
<AvatarUpload
  currentAvatar={user.avatar}
  onUpload={handleAvatarUpload}
  loading={uploading}
/>
```

#### AvailabilityPicker
```jsx
// Editable
<AvailabilityPicker
  availability={availability}
  onChange={setAvailability}
  readOnly={false}
/>

// Read-only
<AvailabilityPicker
  availability={user.availability}
  onChange={() => {}}
  readOnly={true}
/>
```

#### ProfileSkillCard
```jsx
<ProfileSkillCard
  skill={skillData}
  type="offered"
  showActions={true}
  onEdit={handleEdit}
  onDelete={handleDelete}
/>
```

## Styling

All components use:
- Tailwind CSS utility classes
- Consistent color scheme (indigo/purple gradient)
- Responsive breakpoints (sm, md, lg)
- Smooth transitions and animations
- Lucide React icons
- Custom utility classes from `index.css`

## Data Structure

### User Profile
```javascript
{
  _id: string,
  name: string,
  email: string,
  avatar: string,
  bio: string,
  location: string,
  rating: number,
  reviewCount: number,
  timeCredits: number,
  sessionsCompleted: number,
  skillsWanted: string[],
  availability: {
    Monday: string[],    // e.g., ['09:00', '10:00', '11:00']
    Tuesday: string[],
    // ... other days
  },
  badges: [{
    name: string,
    icon: string,
    description: string
  }],
  createdAt: date,
  lastActive: date,
  responseTime: string
}
```

### Skill
```javascript
{
  _id: string,
  title: string,
  description: string,
  category: string,
  level: string,        // Beginner/Intermediate/Advanced/Expert
  yearsOfExperience: number,
  rating: number
}
```

### Review
```javascript
{
  _id: string,
  reviewer: {
    _id: string,
    name: string,
    avatar: string
  },
  rating: number,       // 1-5
  comment: string,
  createdAt: date
}
```

## Backend Requirements

The frontend expects these API endpoints:

```
GET    /api/users/:userId              - Get user profile
GET    /api/users/me                   - Get current user
PUT    /api/users/me                   - Update profile
POST   /api/users/me/avatar            - Upload avatar
GET    /api/users/:userId/skills       - Get user's skills
POST   /api/users/me/skills            - Add skill
PUT    /api/users/me/skills/:skillId   - Update skill
DELETE /api/users/me/skills/:skillId   - Delete skill
POST   /api/users/me/skills-wanted     - Add learning interest
DELETE /api/users/me/skills-wanted/:id - Remove learning interest
PUT    /api/users/me/availability      - Update availability
GET    /api/users/:userId/reviews      - Get reviews
GET    /api/users/me/completion        - Get completion %
GET    /api/users/:userId/compatibility - Get compatibility score
```

## Future Enhancements

- Real-time messaging integration
- Video call integration for sessions
- Advanced filtering and search
- Skill endorsements from other users
- Achievement system with more badges
- Social sharing features
- Profile analytics dashboard
- Bulk availability import/export
- Calendar integration (Google, Outlook)
- Mobile app version
