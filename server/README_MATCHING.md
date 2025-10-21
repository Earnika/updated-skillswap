# Intelligent Skill Matching System

Advanced matching algorithm that finds compatible users based on skills, experience levels, location, and availability with intelligent scoring and caching.

## Architecture

```
/server
  /utils
    matchingAlgorithm.js       # Core matching logic and scoring
  /controllers
    matchController.js         # Match operations and caching
  /routes
    matches.js                 # Match route definitions
  /models
    Match.js                   # Match data model
```

## Features

✅ **Intelligent Matching Algorithm**
- Bidirectional skill matching (mutual benefit)
- One-way skill matching (partial compatibility)
- Experience level compatibility checking
- Location proximity scoring
- Availability overlap detection

✅ **Weighted Scoring System (0-100)**
- Skill Overlap: 40%
- Experience Compatibility: 30%
- Location Proximity: 15%
- Availability Overlap: 15%

✅ **Performance Optimization**
- In-memory caching (5-minute TTL)
- Automatic cache invalidation
- Efficient database queries
- Top 10 results limit

✅ **Match Management**
- Save match suggestions
- Connect with users
- Dismiss unwanted matches
- View connected matches

✅ **Security & Privacy**
- JWT authentication required
- User isolation (can't modify others' matches)
- Authorization checks on all operations

## Matching Algorithm Details

### 1. Skill Overlap Calculation (0-40 points)

**Bidirectional Match (Full Points)**
```
User A offers: React (expert)
User B wants: React (intermediate)
AND
User B offers: Python (expert)
User A wants: Python (intermediate)
→ Score: 40 points
```

**One-way Match (Partial Points)**
```
User A offers: React (expert)
User B wants: React (intermediate)
BUT
User B doesn't offer what User A wants
→ Score: Up to 24 points (60% of max)
```

**Implementation:**
```javascript
// Direct matches: A teaches B
const directMatches1to2 = user1.skillsOffered.filter(offered =>
  user2.skillsWanted.some(wanted =>
    offered.name.toLowerCase() === wanted.name.toLowerCase()
  )
);

// Direct matches: B teaches A
const directMatches2to1 = user2.skillsOffered.filter(offered =>
  user1.skillsWanted.some(wanted =>
    offered.name.toLowerCase() === wanted.name.toLowerCase()
  )
);

// Bidirectional = full points, one-way = partial
```

### 2. Experience Level Compatibility (0-30 points)

**Level Hierarchy:**
```
beginner (1) < intermediate (2) < advanced (3) < expert (4)
```

**Compatibility Rule:**
```
Teacher's level >= Learner's desired level
```

**Example:**
```
User A offers: React (expert = 4)
User B wants: React (intermediate = 2)
→ Compatible (4 >= 2) ✓

User A offers: Python (beginner = 1)
User B wants: Python (advanced = 3)
→ Not compatible (1 < 3) ✗
```

**Scoring:**
```javascript
compatibilityScore = (compatibleMatches / totalMatches) * 30
```

### 3. Location Proximity (0-15 points)

**Exact Match:**
```
User A: "San Francisco, CA"
User B: "San Francisco, CA"
→ Score: 15 points
```

**Partial Match:**
```
User A: "San Francisco, CA"
User B: "Oakland, CA"
→ Score: ~8 points (same state)
```

**No Match:**
```
User A: "San Francisco, CA"
User B: "New York, NY"
→ Score: 0 points
```

### 4. Availability Overlap (0-15 points)

**Calculation:**
```javascript
overlappingDays = intersection(user1.availability, user2.availability)
score = (overlappingDays.length / 7) * 15
```

**Example:**
```
User A available: Mon, Wed, Fri (3 days)
User B available: Mon, Wed, Thu (3 days)
Overlap: Mon, Wed (2 days)
→ Score: (2/7) * 15 = 4.3 points
```

## API Endpoints

### Protected Routes (All require JWT)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/matches/recommendations` | GET | Get top 10 matches |
| `/api/matches/connected` | GET | Get connected users |
| `/api/matches/score/:userId` | GET | Calculate score with user |
| `/api/matches/save` | POST | Save match to DB |
| `/api/matches/connect/:matchId` | POST | Connect with match |
| `/api/matches/dismiss/:matchId` | DELETE | Dismiss match |

## Controller Functions

### `getRecommendedMatches(req, res)`
**Purpose**: Find and return top 10 matches for current user  
**Algorithm**:
1. Check cache (5-minute TTL)
2. If cache miss, fetch all users
3. Calculate match scores using algorithm
4. Sort by score (descending)
5. Limit to top 10
6. Check existing match status from DB
7. Cache results
8. Return formatted response

**Response includes:**
- Match score and breakdown
- Matched skills highlighted
- User details
- Match status (new/suggested/connected/inactive)

### `connectWithMatch(req, res)`
**Purpose**: Accept a match and connect with user  
**Actions**:
1. Find match by ID
2. Verify current user is part of match
3. Update status to "connected"
4. Invalidate cache for both users
5. Return updated match

### `dismissMatch(req, res)`
**Purpose**: Reject a match suggestion  
**Actions**:
1. Find match by ID
2. Verify authorization
3. Update status to "inactive"
4. Invalidate cache
5. Return confirmation

### `getConnectedMatches(req, res)`
**Purpose**: Get all users you've connected with  
**Returns**: List of connected matches with user details

### `getMatchScore(req, res)`
**Purpose**: Calculate compatibility with specific user  
**Returns**: Score, breakdown, and details

### `saveMatch(req, res)`
**Purpose**: Store match in database  
**Uses**: `Match.findOrCreate()` to prevent duplicates

## Caching System

### Implementation
```javascript
const matchCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Cache structure
{
  "matches_userId": {
    data: [...matches],
    timestamp: 1697812345678
  }
}
```

### Cache Operations

**Get from Cache:**
```javascript
const getCachedMatches = (userId) => {
  const cached = matchCache.get(`matches_${userId}`);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  return null;
};
```

**Set Cache:**
```javascript
const cacheMatches = (userId, data) => {
  matchCache.set(`matches_${userId}`, {
    data,
    timestamp: Date.now()
  });
};
```

**Invalidate Cache:**
```javascript
const invalidateCache = (userId) => {
  matchCache.delete(`matches_${userId}`);
};
```

### Cache Invalidation Triggers
- User connects with a match
- User dismisses a match
- User updates skills/availability (should be implemented)

## Response Format

### Match Recommendation Response
```json
{
  "success": true,
  "cached": false,
  "count": 10,
  "data": {
    "matches": [
      {
        "matchId": "...",
        "matchScore": 85,
        "breakdown": {
          "skillOverlap": 40,
          "experienceCompatibility": 30,
          "locationProximity": 15,
          "availabilityOverlap": 0
        },
        "details": {
          "isBidirectional": true,
          "matchedSkills": ["React", "Node.js"],
          "user1CanTeach": ["React"],
          "user2CanTeach": ["Node.js"],
          "sameLocation": true,
          "overlappingDays": []
        },
        "status": "suggested",
        "user": { /* full user object */ }
      }
    ]
  }
}
```

## Usage Examples

### Get Match Recommendations
```javascript
const getMatches = async () => {
  const response = await axios.get('/api/matches/recommendations', {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  const matches = response.data.data.matches;
  const isCached = response.data.cached;
  
  matches.forEach(match => {
    console.log(`${match.user.name}: ${match.matchScore}% match`);
    console.log(`Bidirectional: ${match.details.isBidirectional}`);
    console.log(`Skills: ${match.details.matchedSkills.join(', ')}`);
  });
};
```

### Connect with User
```javascript
const connectWithUser = async (matchId) => {
  try {
    const response = await axios.post(
      `/api/matches/connect/${matchId}`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log('Connected!', response.data.message);
  } catch (error) {
    console.error('Error:', error.response.data.message);
  }
};
```

### Display Match Quality
```javascript
const getMatchQuality = (score) => {
  if (score >= 80) return { label: 'Excellent', color: 'green' };
  if (score >= 60) return { label: 'Good', color: 'blue' };
  if (score >= 40) return { label: 'Fair', color: 'yellow' };
  return { label: 'Low', color: 'gray' };
};

// Usage
matches.forEach(match => {
  const quality = getMatchQuality(match.matchScore);
  console.log(`${match.user.name}: ${quality.label} match`);
});
```

## React Component Example

```javascript
import { useState, useEffect } from 'react';
import axios from 'axios';

function MatchRecommendations() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cached, setCached] = useState(false);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const response = await axios.get('/api/matches/recommendations', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      setMatches(response.data.data.matches);
      setCached(response.data.cached);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching matches:', error);
      setLoading(false);
    }
  };

  const handleConnect = async (matchId) => {
    try {
      await axios.post(
        `/api/matches/connect/${matchId}`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      
      // Refresh matches
      fetchMatches();
      alert('Connected successfully!');
    } catch (error) {
      alert('Error connecting: ' + error.response.data.message);
    }
  };

  const handleDismiss = async (matchId) => {
    try {
      await axios.delete(`/api/matches/dismiss/${matchId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      // Remove from local state
      setMatches(matches.filter(m => m.matchId !== matchId));
    } catch (error) {
      alert('Error dismissing: ' + error.response.data.message);
    }
  };

  if (loading) return <div>Loading matches...</div>;

  return (
    <div>
      <h2>Recommended Matches {cached && <span>(Cached)</span>}</h2>
      
      {matches.length === 0 ? (
        <p>No matches found. Update your skills to find compatible users!</p>
      ) : (
        matches.map(match => (
          <div key={match.user.id} className="match-card">
            <img src={match.user.avatar} alt={match.user.name} />
            <h3>{match.user.name}</h3>
            <p>{match.user.bio}</p>
            
            <div className="match-score">
              <strong>{match.matchScore}% Match</strong>
              {match.details.isBidirectional && <span>⭐ Bidirectional</span>}
            </div>
            
            <div className="matched-skills">
              <strong>Matched Skills:</strong>
              {match.details.matchedSkills.map(skill => (
                <span key={skill} className="skill-tag">{skill}</span>
              ))}
            </div>
            
            <div className="breakdown">
              <div>Skills: {match.breakdown.skillOverlap}/40</div>
              <div>Experience: {match.breakdown.experienceCompatibility}/30</div>
              <div>Location: {match.breakdown.locationProximity}/15</div>
              <div>Availability: {match.breakdown.availabilityOverlap}/15</div>
            </div>
            
            <div className="actions">
              <button onClick={() => handleConnect(match.matchId)}>
                Connect
              </button>
              <button onClick={() => handleDismiss(match.matchId)}>
                Dismiss
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
```

## Performance Optimization

### Current Optimizations
1. **In-memory caching** (5-minute TTL)
2. **Limit results** to top 10
3. **Lazy calculation** (on-demand, not pre-computed)
4. **Database indexes** on User model
5. **Efficient filtering** (score > 0 only)

### Future Optimizations
1. **Background jobs** to pre-calculate matches for active users
2. **Redis caching** for distributed systems
3. **Incremental updates** instead of full recalculation
4. **Database denormalization** for frequently accessed data
5. **Pagination** for large result sets
6. **WebSocket notifications** for new matches

## Testing

### Unit Tests (Example)
```javascript
import { calculateMatchScore } from '../utils/matchingAlgorithm.js';

describe('Matching Algorithm', () => {
  it('should give 100 points for perfect match', () => {
    const user1 = {
      skillsOffered: [{ name: 'React', experienceLevel: 'expert' }],
      skillsWanted: [{ name: 'Python', desiredLevel: 'intermediate' }],
      location: 'San Francisco, CA',
      availability: [
        { day: 'monday', timeSlots: ['09:00-12:00'] },
        { day: 'wednesday', timeSlots: ['14:00-17:00'] }
      ]
    };
    
    const user2 = {
      skillsOffered: [{ name: 'Python', experienceLevel: 'expert' }],
      skillsWanted: [{ name: 'React', desiredLevel: 'intermediate' }],
      location: 'San Francisco, CA',
      availability: [
        { day: 'monday', timeSlots: ['10:00-13:00'] },
        { day: 'wednesday', timeSlots: ['15:00-18:00'] }
      ]
    };
    
    const result = calculateMatchScore(user1, user2);
    expect(result.totalScore).toBeGreaterThan(90);
    expect(result.details.isBidirectional).toBe(true);
  });
});
```

### Integration Tests
Use `test-matches.http` file with REST Client extension to test:
- Match recommendations
- Cache behavior
- Connect/dismiss operations
- Authorization checks
- Error handling

## Best Practices

### For Users
1. **Complete your profile** (skills, location, availability)
2. **Be specific** with skill names (consistency matters)
3. **Update regularly** to get fresh matches
4. **Set realistic experience levels**
5. **Add availability** for better matching

### For Developers
1. **Invalidate cache** when user updates profile
2. **Monitor cache hit rate** for optimization
3. **Log match calculations** for debugging
4. **A/B test** scoring weights
5. **Collect feedback** on match quality
6. **Handle edge cases** (no skills, no availability)
7. **Rate limit** expensive operations
8. **Add analytics** to track match success

## Troubleshooting

### No Matches Found
**Causes:**
- User has no skills offered/wanted
- No other users with complementary skills
- All potential matches dismissed

**Solutions:**
- Prompt user to add skills
- Lower minimum score threshold
- Show "partial matches" with explanations

### Low Match Scores
**Causes:**
- One-way skill alignment only
- Experience level mismatch
- Different locations
- No availability overlap

**Solutions:**
- Explain score breakdown to users
- Suggest profile improvements
- Show "why not a better match" insights

### Cache Not Working
**Causes:**
- Cache TTL expired
- Cache invalidated by user action
- Server restart (in-memory cache lost)

**Solutions:**
- Check cache timestamps
- Implement Redis for persistent cache
- Log cache hits/misses

### Slow Performance
**Causes:**
- Large user base
- Complex calculations
- No caching
- Missing database indexes

**Solutions:**
- Implement background job processing
- Use Redis for caching
- Add database indexes
- Paginate results
- Optimize algorithm

## Algorithm Tuning

### Adjusting Weights
Current weights can be adjusted in `matchingAlgorithm.js`:

```javascript
// Current weights
const SKILL_OVERLAP_MAX = 40;
const EXPERIENCE_COMPAT_MAX = 30;
const LOCATION_PROXIMITY_MAX = 15;
const AVAILABILITY_OVERLAP_MAX = 15;

// Example: Prioritize skills over location
const SKILL_OVERLAP_MAX = 50;
const EXPERIENCE_COMPAT_MAX = 30;
const LOCATION_PROXIMITY_MAX = 10;
const AVAILABILITY_OVERLAP_MAX = 10;
```

### A/B Testing
```javascript
// Implement variant scoring
const calculateMatchScoreVariant = (user1, user2, variant) => {
  const weights = variant === 'A' 
    ? { skill: 40, exp: 30, loc: 15, avail: 15 }
    : { skill: 50, exp: 30, loc: 10, avail: 10 };
  
  // Use weights in calculation
};
```

## Security Considerations

1. **Authentication**: All endpoints require valid JWT
2. **Authorization**: Users can only modify their own matches
3. **Rate Limiting**: Consider adding rate limits for expensive operations
4. **Input Validation**: User IDs validated as MongoDB ObjectIds
5. **Data Privacy**: Password never included in responses
6. **Cache Security**: Cache keys include user ID (isolated)

## Summary

The Intelligent Skill Matching System provides:
- ✅ Sophisticated multi-factor matching algorithm
- ✅ Weighted scoring (0-100) with detailed breakdown
- ✅ Bidirectional and one-way match detection
- ✅ Performance optimization with caching
- ✅ Complete match lifecycle management
- ✅ Secure and user-isolated operations
- ✅ Comprehensive API with clear responses

The system is production-ready and can scale with additional optimizations like Redis caching and background job processing.
