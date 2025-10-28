# YouTube to VSL Slides Converter - TODO

## Core Features
- [x] YouTube URL input with transcript extraction
- [x] AI-powered transcript-to-VSL conversion (max 6 words/slide)
- [x] Slide preview with VSL styling (black bg, neon colors, emojis)
- [ ] Slide editing interface
- [x] Export to PPTX format
- [x] Export to HTML format (can be converted to PDF)
- [x] User authentication and project saving
- [x] Project history and management

## Database Schema
- [x] Projects table (user_id, youtube_url, transcript, created_at)
- [x] Slides table (project_id, slide_number, content, style_data)

## Frontend Pages
- [x] Landing page with demo
- [x] Converter interface (URL input + preview)
- [ ] Slide editing interface
- [x] Project dashboard
- [ ] Export/download page

## Backend API
- [x] YouTube transcript extraction endpoint
- [x] AI conversion endpoint (transcript → VSL slides)
- [x] Project CRUD operations
- [x] Slide CRUD operations
- [ ] Export generation endpoint

## Nice-to-Have
- [ ] Meme/GIF search integration
- [ ] Custom color schemes
- [ ] Batch processing
- [ ] Analytics dashboard




## New Features
- [x] Replace Manus AI with OpenRouter for standalone SaaS
- [x] Add configurable AI provider (supports any OpenRouter model)
- [x] Add OpenRouter API key support




## Bugs
- [x] Fix React hooks order error in Project.tsx (early returns before hooks)

