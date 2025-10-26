# Review and Rating System Documentation

## Overview
Comprehensive review and rating system with interactive star ratings, predefined tags, and beautiful animations for user feedback after session completion.

## Features Implemented

### 1. Review Modal (`ReviewModal.jsx`)

#### Trigger Points
- After completing a session (from Sessions page)
- "Leave Review" button on completed session cards
- Automatic prompt after session completion

#### Form Components

**Session Context Header**
- Gradient background (indigo to purple)
- Partner's avatar and name
- Skill that was taught/learned
- Session date display

**Star Rating** (Required)
- Interactive 5-star system
- Hover effects with scale animation
- Click to select rating
- Real-time display of selected rating
- Extra-large stars for visibility
- Animated star bounce on hover
- Shows rating number (e.g., "4 stars")

**Predefined Tags** (Optional, Multi-select)
- 8 predefined quality tags:
  1. **Helpful** (Blue)
  2. **Patient** (Green)
  3. **Knowledgeable** (Purple)
  4. **Clear Communicator** (Indigo)
  5. **Engaging** (Pink)
  6. **Well Prepared** (Yellow)
  7. **Flexible** (Teal)
  8. **Responsive** (Orange)
- Color-coded badges
- Toggle selection with checkmark
- Scale animation on selection
- Border highlight for selected tags

**Comment Field** (Optional)
- Textarea with 500 character limit
- Real-time character counter
- Warning color when < 50 characters remaining
- Placeholder text for guidance
- Resize disabled for consistent UI

#### Features
- **Form Validation**: Rating required before submission
- **Loading States**: Spinner during API call
- **Success Notification**: Toast on successful submission
- **Error Handling**: Clear error messages
- **Auto-close**: Modal closes after successful submission
- **Form Reset**: Clears all fields after submission

### 2. Star Rating Component (`StarRating.jsx`)

#### Props
- `rating` - Current rating value (0-5)
- `onRatingChange` - Callback when rating changes
- `size` - 'sm', 'md', 'lg', 'xl' (default: 'md')
- `interactive` - Boolean for clickable stars
- `showNumber` - Display numeric rating

#### Sizes
- **sm**: 16px (h-4 w-4) - For review cards
- **md**: 24px (h-6 w-6) - For general use
- **lg**: 32px (h-8 w-8) - For profile headers
- **xl**: 40px (h-10 w-10) - For review modal

#### Interactive Features
- **Hover Effect**: Preview rating on hover
- **Click to Rate**: Set rating on click
- **Bounce Animation**: Stars bounce on hover
- **Fill Animation**: Smooth color transition
- **Scale on Hover**: 110% scale transform
- **Drop Shadow**: Enhanced on hover

#### Display Modes
- **Read-only**: Show rating without interaction
- **Interactive**: Allow user to select rating
- **With Number**: Show numeric value (e.g., "4.5")

### 3. Reviews Section (`ReviewsSection.jsx`)

#### Overall Rating Summary

**Left Panel: Aggregate Rating**
- Large numeric display (e.g., "4.8")
- Star rating visualization
- Total review count
- Centered layout

**Right Panel: Rating Distribution**
- Horizontal bar chart for each star level (5★ to 1★)
- Percentage display
- Count in parentheses
- Gradient fill (yellow to orange)
- Smooth animation on load

#### Sort Options
Three sorting methods:
1. **Most Recent** (Clock icon) - Default
2. **Highest Rated** (TrendingUp icon)
3. **Lowest Rated** (TrendingDown icon)

Features:
- Icon-based buttons
- Active state highlighting (indigo background)
- Responsive labels (hidden on mobile)
- Resets to page 1 on sort change

#### Review Cards Grid
- Stacked layout (one per row)
- Hover shadow effect
- Border on hover
- Smooth transitions

#### Pagination
- 10 reviews per page
- Previous/Next buttons
- Page number buttons
- Smart ellipsis (...) for many pages
- Shows: First, Last, Current, Adjacent pages
- Scroll to top on page change
- Disabled state for boundary pages

#### Empty State
- Large star icon
- "No Reviews Yet" heading
- Helpful message
- Centered layout
- Gray color scheme

### 4. Review Card Component (`ReviewCard.jsx`)

#### Header Section
- **Reviewer Avatar**: Clickable to profile, 48px circular
- **Reviewer Name**: Clickable link, hover effect
- **Date**: Relative time (e.g., "2 days ago", "3 weeks ago")
- **Star Rating**: Small stars (sm size)

#### Tags Display
- Color-coded badges matching modal tags
- Wrapped layout for multiple tags
- Rounded full style
- Small font size

#### Comment Section
- Full text display or truncated
- **Expand/Collapse**: For comments > 150 characters
- "Read more" / "Show less" button
- Chevron icons (up/down)
- Smooth fade-in animation on expand

#### Session Info
- Bottom border separator
- Skill name display
- Small gray text

#### Hover Effects
- Shadow increase
- Smooth transition (200ms)
- Border color change

### 5. Services

#### `reviewService.js`
Complete API integration with 7 methods:

**Review Operations**
- `submitReview(sessionId, reviewData)` - Submit new review
- `getUserReviews(userId, params)` - Get user's reviews with filters
- `getReviewStats(userId)` - Get aggregate statistics
- `getReviewById(reviewId)` - Get specific review
- `updateReview(reviewId, data)` - Update existing review
- `deleteReview(reviewId)` - Delete review
- `reportReview(reviewId, reason)` - Report inappropriate review

## Data Structures

### Review Object
```javascript
{
  _id: string,
  session: {
    _id: string,
    skill: string,
    dateTime: Date
  },
  reviewer: {
    _id: string,
    name: string,
    avatar: string
  },
  reviewee: {
    _id: string,
    name: string
  },
  rating: number,           // 1-5
  tags: string[],          // Array of tag IDs
  comment: string,         // Optional, max 500 chars
  createdAt: Date,
  updatedAt: Date
}
```

### Review Stats Object
```javascript
{
  averageRating: number,    // e.g., 4.7
  totalReviews: number,     // Total count
  distribution: {
    5: number,              // Count of 5-star reviews
    4: number,
    3: number,
    2: number,
    1: number
  }
}
```

### Review Submission Data
```javascript
{
  rating: number,           // 1-5, required
  tags: string[],          // Optional array of tag IDs
  comment: string          // Optional, max 500 chars
}
```

## Usage Examples

### Using ReviewModal
```jsx
import ReviewModal from '../components/ReviewModal';

const [showReview, setShowReview] = useState(false);
const [session, setSession] = useState(null);

<ReviewModal
  isOpen={showReview}
  onClose={() => setShowReview(false)}
  session={session}
  onSuccess={() => {
    loadSessions();
    notify.success('Review submitted!');
  }}
/>
```

### Using StarRating
```jsx
import StarRating from '../components/StarRating';

// Read-only display
<StarRating rating={4.5} size="md" />

// Interactive rating
<StarRating
  rating={rating}
  onRatingChange={setRating}
  size="xl"
  interactive={true}
  showNumber={true}
/>
```

### Using ReviewsSection
```jsx
import ReviewsSection from '../components/ReviewsSection';

// In profile page
<ReviewsSection userId={user._id} />
```

### Using ReviewCard
```jsx
import ReviewCard from '../components/ReviewCard';

{reviews.map(review => (
  <ReviewCard key={review._id} review={review} />
))}
```

## Animations

### Star Rating Animations
```css
/* Star bounce on hover */
.animate-star-bounce {
  animation: starBounce 0.3s ease-in-out;
}

@keyframes starBounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}
```

### Tag Selection Animation
- Scale to 105% on selection
- Shadow increase
- Smooth transition (200ms)

### Comment Expand/Collapse
- Fade-in animation (0.3s)
- Smooth height transition
- Chevron rotation

### Rating Distribution Bars
- Width animation on load (500ms)
- Gradient fill effect

### Modal Entrance
- Scale-in animation (0.3s)
- Backdrop fade-in

## Responsive Design

### Mobile (< 768px)
- Full-width modals
- Stacked form layout
- Hidden sort labels (icons only)
- Larger touch targets
- Adjusted padding

### Tablet (768px - 1024px)
- 2-column rating summary
- Comfortable spacing
- Readable font sizes

### Desktop (> 1024px)
- Optimal layout
- Hover effects enabled
- Full labels visible
- Maximum readability

## Integration Points

### Sessions Page
- "Leave Review" button on completed sessions
- Opens ReviewModal on click
- Refreshes session list after submission

### Profile Page
- Add ReviewsSection component
- Display user's received reviews
- Show aggregate rating and distribution

### Example Integration
```jsx
// In Profile.jsx
import ReviewsSection from '../components/ReviewsSection';

// In the profile content
<ReviewsSection userId={profile._id} />
```

## Backend API Requirements

```
POST   /api/reviews/session/:sessionId
       Body: { rating, tags, comment }
       Response: { data: Review }

GET    /api/reviews/user/:userId?sortBy=&page=&limit=
       Response: { data: Review[], pages, total }

GET    /api/reviews/user/:userId/stats
       Response: { data: ReviewStats }

GET    /api/reviews/:reviewId
       Response: { data: Review }

PUT    /api/reviews/:reviewId
       Body: { rating, tags, comment }
       Response: { data: Review }

DELETE /api/reviews/:reviewId
       Response: { success: true }

POST   /api/reviews/:reviewId/report
       Body: { reason }
       Response: { success: true }
```

## Key Features Summary

✅ **Interactive Star Rating**
- Hover preview
- Click to select
- Bounce animation
- Multiple sizes
- Read-only mode

✅ **Predefined Tags**
- 8 quality indicators
- Color-coded
- Multi-select
- Visual feedback
- Scale animation

✅ **Character Counter**
- 500 character limit
- Real-time display
- Warning colors
- Helpful guidance

✅ **Rating Distribution**
- Visual bar chart
- Percentage display
- Smooth animations
- Color gradients

✅ **Smart Pagination**
- Page numbers
- Ellipsis for many pages
- Boundary detection
- Scroll to top

✅ **Expand/Collapse Comments**
- Truncate long text
- Read more/less
- Smooth animation
- Chevron indicators

✅ **Sort Options**
- Recent, Highest, Lowest
- Icon-based
- Active highlighting
- Responsive labels

✅ **Empty States**
- Clear messaging
- Icon illustrations
- Helpful text

✅ **Responsive Design**
- Mobile-first
- Touch-friendly
- Adaptive layouts

✅ **Form Validation**
- Required rating
- Character limits
- Error messages
- Loading states

## Best Practices

### User Experience
- Always show session context in review modal
- Provide predefined tags for quick feedback
- Make comments optional to reduce friction
- Show character count to guide users
- Use relative dates for better context

### Performance
- Lazy load reviews (pagination)
- Optimize images (avatars)
- Debounce sort/filter changes
- Cache review stats

### Accessibility
- Keyboard navigation for stars
- ARIA labels for interactive elements
- Focus management in modals
- Color contrast compliance

### Data Quality
- Require rating (1-5 stars)
- Optional but encouraged comments
- Predefined tags for consistency
- Character limits to prevent spam

## Future Enhancements

- Photo/video attachments
- Review responses from reviewees
- Helpful/unhelpful voting
- Verified purchase badges
- Review moderation system
- Sentiment analysis
- Review highlights/summaries
- Filter by rating/tags
- Export reviews
- Review reminders
- Bulk review management
- Review templates
- Anonymous reviews option
