# Hangman Party - Multiplayer Word Game

## Overview

Hangman Party is a real-time multiplayer Hangman web application where players compete against each other in word-guessing games. Players join rooms via QR codes or shareable links, with support for 1v1 and group modes (2-8 players). The game features turn-based gameplay with rotating Word Setter and Guesser roles, built with a modern React frontend and Node.js/Socket.IO backend for real-time communication.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with hot module replacement
- **Routing**: Wouter (lightweight React router)
- **State Management**: React Context (GameProvider) + TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Real-time Communication**: Socket.IO client for WebSocket connections
- **Typography**: Poppins font (Google Fonts) for friendly, legible UI

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Real-time**: Socket.IO server for WebSocket-based room/game state synchronization
- **API Pattern**: REST endpoints for health checks, WebSocket events for game actions
- **State Storage**: In-memory storage (rooms Map) - designed to be swappable to Redis later
- **Build**: esbuild for server bundling, Vite for client bundling

### Data Flow
1. Players connect via Socket.IO and receive a unique player ID
2. Room state is managed server-side and broadcast to all connected clients on changes
3. Game actions (create room, join, set word, guess letter) are socket events with callbacks
4. Client state is derived from server broadcasts through the GameProvider context

### Key Design Patterns
- **Socket Event Pattern**: All game actions use socket events with acknowledgment callbacks for success/error handling
- **State Sanitization**: Server sanitizes room data before sending to clients (hides secret word from guessers)
- **Component Composition**: UI built with reusable shadcn/ui primitives + custom game components

### Project Structure
```
/client          - React frontend (Vite)
  /src/components  - UI components (game-specific + shadcn/ui)
  /src/pages       - Route pages (landing, lobby, game, join)
  /src/hooks       - Custom hooks (useGame, useToast)
  /src/lib         - Utilities (socket manager, query client)
/server          - Express backend
  /game-state.ts   - In-memory room/player state management
  /socket-handlers.ts - Socket.IO event handlers
/shared          - Shared types and schemas (Zod validation)
```

## External Dependencies

### Database
- **Drizzle ORM**: Configured with PostgreSQL dialect for future database integration
- **Current Storage**: In-memory Map-based storage (MemStorage class)
- **Schema Location**: `shared/schema.ts` with Zod validation schemas

### Real-time Communication
- **Socket.IO**: WebSocket server and client for real-time game state synchronization
- Supports both websocket and polling transports

### UI Components
- **shadcn/ui**: Full component library with Radix UI primitives
- **QR Code**: `qrcode.react` for room sharing QR codes
- **Icons**: Lucide React icons

### Build & Development
- **Vite**: Frontend bundler with React plugin and Replit-specific plugins
- **esbuild**: Server bundling for production
- **TypeScript**: Full type safety across client, server, and shared code

### Validation
- **Zod**: Schema validation for game inputs (room settings, word guesses, player data)
- **drizzle-zod**: Integration between Drizzle and Zod schemas
- **Server-side Validation**: All socket events validate payloads with Zod schemas before processing

## Recent Updates (December 2025)

### Completed MVP Features
- Room creation and joining via QR code or room code
- Player ready status and host game controls
- Word setter modal with category selection (Movies, Animals, Countries, Food, Sports, Music)
- Turn-based letter guessing with score tracking
- Solve word functionality for guessing the entire word
- Round end/match end modals with winner display
- Responsive design with dark/light theme support

### Play Against Computer (Coop Mode)
- New game mode where all players work together to guess words selected by the computer
- Three difficulty levels: Easy (common 4-6 letter words), Medium (moderately complex 6-10 letter words), Hard (challenging 10+ letter words)
- Ten word categories: Movies, Animals, Countries, Food, Sports, Music, Science, History, Technology, Nature
- Word bank with ~100 words across all categories and difficulty levels
- Automatic word selection - no word setter modal needed
- Scoring: +2 per correct letter, +10 for solving the word, +5 to all players when round is won
- Used word tracking prevents repetition within same game session

### Security Measures
- Secret word sanitized from room state before broadcasting to clients
- Only the word setter sees the full secret word
- Schema validation on all socket events prevents invalid state mutations

### Reconnection Handling
- Players marked as disconnected when socket drops
- Room host automatically reassigned if host leaves
- Rooms cleaned up when all players disconnect