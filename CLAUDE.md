# AI-Powered STEM Notes App - Project Brief

## Overview
A desktop + mobile note-taking application designed for STEM students that combines fast typing with AI-powered LaTeX formatting. The core value proposition is allowing students to type at full speed, then use AI to instantly format mathematical notation, equations, and symbols.

## Core Problem
- Typing is fast but formatting math/equations is slow and breaks flow
- iPad handwriting is slow and messy
- Switching between devices is cumbersome
- Existing tools (Obsidian) have too much friction for linking/organization

## MVP Features (Phase 1)

### Desktop App (Primary Focus)
- Rich text editor for note-taking
- **Hotkey-triggered AI formatting** (main feature)
  - User types normally: "x2+2x+3>=5"
  - Hits hotkey (e.g., Cmd+Shift+F)
  - AI processes and replaces with proper LaTeX: "x² + 2x + 3 ≥ 5"
  - Uses GPT-5-nano for cost efficiency ($0.05/M input, $0.40/M output)
- LaTeX rendering with KaTeX
- Basic folder/course organization
- Cloud sync for notes

### Mobile App (React Native)
- Image upload from phone camera
- Quick text notes
- Syncs to desktop app's folder system
- Images appear in desktop app's "storage bin" for each course/folder

### Backend/Infrastructure
- **Supabase** for:
  - PostgreSQL database (users, folders, notes metadata, image metadata)
  - Realtime subscriptions (for instant sync between devices)
  - Storage (for images)
  - Auth
- Real-time sync: when image uploaded from mobile → instantly appears on desktop

## Technical Architecture

### Tech Stack
- **Desktop**: Electron + React
  - Editor: Tiptap or Lexical
  - LaTeX rendering: KaTeX
- **Mobile**: React Native
- **Backend**: Supabase (Postgres + Realtime + Storage)
- **AI**: GPT-5-nano API for text formatting

### Database Schema (Supabase Postgres)
```sql
-- Users (handled by Supabase Auth)

-- Folders/Courses
CREATE TABLE folders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Notes
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  folder_id UUID REFERENCES folders(id),
  user_id UUID REFERENCES auth.users(id),
  title TEXT,
  content TEXT, -- Rich text content with LaTeX
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Images
CREATE TABLE images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  folder_id UUID REFERENCES folders(id),
  user_id UUID REFERENCES auth.users(id),
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL, -- Path in Supabase Storage
  file_size INTEGER,
  uploaded_at TIMESTAMP DEFAULT NOW()
);
```

### Real-time Sync Flow

**Image Upload:**
1. Mobile: User takes photo → uploads to Supabase Storage
2. Mobile: Insert row in `images` table with metadata
3. Desktop: Subscribed to `images` table for user's current folder
4. Desktop: Receives real-time notification → fetches image URL → displays

**Code Example:**
```javascript
// Desktop: Subscribe to folder's images
const subscription = supabase
  .channel('folder-images')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'images',
    filter: `folder_id=eq.${currentFolderId}`
  }, (payload) => {
    displayNewImage(payload.new);
  })
  .subscribe();
```

### AI Formatting Flow

1. User types text, hits hotkey
2. Extract text that was added/changed since last format
3. Send to GPT-5-nano with prompt:
```
   Convert this text to properly formatted LaTeX. Only format mathematical expressions, equations, and symbols. Preserve regular text as-is.
   
   Input: {userText}
```
4. Receive formatted LaTeX
5. Replace in editor + render with KaTeX

**Cost estimate:** ~$0.0001 per format request → ~$0.18 per student per semester

## Future Features (Phase 2+)

- **AI Auto-linking**: Highlight text and suggest links to related notes
- **AI Chat**: Highlight section → ask questions → AI searches notes for context
- **iPad Drawing Support**: Draw complex diagrams/matrices → sync to desktop
- **OCR on Images**: Extract text/equations from photos
- **Advanced formatting**: Chemistry formulas, matrices, complex fractions
- **Export to PDF**
- **Offline mode** with sync when online

## Business Model

### Pricing (Freemium)
- **Free Tier**: 100 AI formats/month, 100MB storage
- **Pro Tier**: $5/month or $40/year (unlimited formats, 5GB storage)

### Cost Analysis (at 2,000 users)
**Revenue:**
- 300 paid users (15% conversion) × $5/month = $1,500/month

**Costs:**
- API (GPT-5-nano): ~$40/month (negligible)
- Supabase Pro: ~$25/month
- Total: ~$65/month

**Profit:** ~$1,435/month ($17k/year)

## MVP Development Plan

### Week 1-2: Core Prototype
- [ ] Set up Electron + React boilerplate
- [ ] Implement basic text editor (Tiptap)
- [ ] Add hotkey listener
- [ ] Integrate GPT-5-nano API for formatting
- [ ] Implement KaTeX rendering
- [ ] Test with real note-taking scenarios

### Week 3: User Testing
- [ ] Get 5-10 STEM students to test
- [ ] Observe actual usage
- [ ] Validate willingness to pay
- [ ] Iterate on UX based on feedback

### Week 4-6: Full MVP
- [ ] Set up Supabase (database + auth + storage)
- [ ] Implement folder/course organization
- [ ] Add cloud sync for notes
- [ ] Build React Native mobile app (image upload only)
- [ ] Implement real-time image sync

### Week 7-8: Polish & Launch
- [ ] UI/UX refinement
- [ ] Error handling & edge cases
- [ ] Beta test with larger group (~50 students)
- [ ] Deploy desktop app (.dmg for Mac, .exe for Windows)
- [ ] Deploy mobile app (TestFlight/internal testing)

## Key Technical Decisions

### Why Electron?
- Leverage existing web dev skills
- Large ecosystem for rich text editors
- Easy cross-platform (Mac/Windows)
- Can reuse components if building web version later

### Why Supabase over Firebase?
- Cheaper at scale ($25/month vs $50-100/month at 2k users)
- SQL (Postgres) is more flexible for complex queries
- Better for relational data (users → folders → notes → images)
- Open source (can self-host later if needed)

### Why GPT-5-nano?
- 45x cheaper than Claude Sonnet ($0.0001 vs $0.0045 per request)
- More than capable for simple LaTeX formatting
- Makes freemium model economically viable

## Success Metrics

### MVP Validation
- 10+ students actively using for 2+ weeks
- 70%+ say they'd pay for it
- Average 50+ format requests per user per week

### Launch Success
- 500 users in first semester
- 10%+ conversion to paid
- <2% churn rate
- Positive unit economics (revenue > costs)

## Open Questions

1. How aggressive should auto-replacement be? Should it auto-detect context or always require hotkey?
2. What's the undo/edit flow if AI formats incorrectly?
3. Should we support offline mode from day 1 or add later?
4. Do we need collaboration features (sharing notes with classmates)?
5. Should mobile app support full editing or just image upload?

## Resources & Links

- Tiptap docs: https://tiptap.dev/
- KaTeX docs: https://katex.org/
- Supabase docs: https://supabase.com/docs
- Electron docs: https://www.electronjs.org/docs
- GPT-5-nano API: [API endpoint to be determined]

---

## Notes for Development

- Start simple: Get core formatting working before adding bells and whistles
- Test frequently with real users (yourself + classmates)
- Don't over-engineer: MVP should take 6-8 weeks max
- Focus on the ONE thing that matters: fast typing → beautiful math
- Everything else (auto-linking, AI chat, etc.) is gravy

## Contact & Feedback

This is a living document. Update as you learn from building and testing.