# Overview

Vibelink is an AI-based local event & exhibition recommendation curator MVP that helps users discover cultural activities based on mood preferences. The platform features a pastel design (Blue/Mint/Pink/Lilac) with AA+ contrast ratios, focusing on mood-based filtering, route planning, and social sharing capabilities.

**Current Status**: ✅ **MVP COMPLETED** - Core functionality implemented with onboarding, home page, event cards, route planning, and event details. Korean UI with mood-based filtering fully functional.

**Key Features**: 
- ✅ Onboarding with mood selection (8 moods: 힐링, 모던, 레트로, 가족, 실험적, 클래식, 야외, 미니멀)
- ✅ Main screen with 3-column layout (events list, route builder, map placeholder)
- ✅ EventCard component with save/share/add-to-route functionality
- ✅ RoutePanel with ICS calendar export and route optimization
- ✅ Event detail page with comprehensive information display
- ✅ Korean localization throughout the application
- ✅ PostgreSQL database with sample Korean events data

# User Preferences

- Communication style: Simple, everyday language
- Design: ✅ Pastel color scheme (Blue/Mint/Pink/Lilac) with AA+ contrast implemented
- Priority: ✅ Complete MVP functionality achieved - ready for external API integration
- Timeline: ✅ Core MVP completed in sprint - ready for enhancement phase

# Recent Changes (August 2024)

- ✅ **Onboarding Screen**: Complete mood selection interface with Korean labels
- ✅ **Home Page**: 3-column responsive layout with search, mood chips, events list, route panel, and map
- ✅ **EventCard Component**: Full featured cards with mood badges, save functionality, and route integration  
- ✅ **RoutePanel Component**: Interactive route builder with ICS export and optimization
- ✅ **Event Detail Page**: Comprehensive event information with sharing and navigation features
- ✅ **Korean Localization**: All UI text translated and culturally appropriate
- ✅ **Data Integration**: PostgreSQL database with Korean sample events working correctly

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: React Query for server state management, local state with React hooks
- **UI Pattern**: Component-based architecture with reusable UI components organized in `/components/ui/`

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **API Design**: RESTful endpoints under `/api/` routes including events, routes, health checks
- **File Structure**: Monolithic structure with shared types and schemas between client and server

## Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon serverless database
- **ORM**: Drizzle ORM with schema definitions in `/shared/schema.ts`
- **Database Tables**: Users, events, itineraries, saved events, and analytics events
- **Caching**: Redis integration planned for performance optimization

## Authentication and Authorization
- **OAuth Provider**: Kakao JavaScript SDK for social login
- **Session Management**: Planned integration with connect-pg-simple for PostgreSQL session storage
- **User Preferences**: Stored in browser localStorage and synced with database

## Map Integration Architecture
- **Maps Service**: Kakao Maps JavaScript SDK with custom marker clustering
- **Geolocation**: Address geocoding through Kakao's REST API
- **Route Planning**: Custom route generation with polyline support for walking and driving directions
- **Map Synchronization**: Real-time sync between map markers and event card list

# External Dependencies

## Kakao Platform Integration
- **Kakao Maps JavaScript SDK**: Core mapping functionality with marker clustering and custom styling
- **Kakao REST API**: Geocoding and address search capabilities
- **Kakao JavaScript SDK**: OAuth authentication and social sharing features
- **Environment Variables**: `KAKAO_JAVASCRIPT_KEY`, `KAKAO_REST_API_KEY`, `KAKAO_REDIRECT_URI`

## Database and Infrastructure
- **Neon PostgreSQL**: Serverless PostgreSQL database with connection pooling
- **Redis**: Caching layer for improved performance (configured via `REDIS_URL`)
- **Environment**: `DATABASE_URL` for database connection string

## AI and Analytics
- **OpenAI API**: GPT-4o model for automated event categorization and mood labeling
- **Purpose**: Batch processing for event description summarization and mood classification
- **Environment**: `OPENAI_API_KEY` for API access

## Development and Deployment
- **Replit Integration**: Custom Vite plugins for development environment
- **Build Tools**: ESBuild for server-side bundling, Vite for client-side
- **Styling Framework**: Tailwind CSS with PostCSS for processing

## Content and Feeds
- **Event Data Sources**: Configurable public events feed URL (`PUBLIC_EVENTS_FEED_URL`)
- **Seed Data**: City-based seeding system (`CITY_SEED` defaulting to Seoul)
- **Image Handling**: External image URLs stored in database with optional local caching