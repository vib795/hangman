# Hangman Multiplayer - Design Guidelines

## Design Approach
**Reference-Based**: Drawing from modern multiplayer gaming platforms (Among Us, Jackbox Games, Kahoot) that balance playful aesthetics with clear information hierarchy. Focus on social gaming experience with clean, accessible UI.

## Core Design Principles
1. **Clarity First**: Game state, turn order, and roles must be instantly recognizable
2. **Social Energy**: Warm, inviting visuals that encourage group play
3. **Mobile-Optimized**: Touch-friendly, thumb-zone aware design
4. **Scan-Friendly Information**: Critical game info digestible at a glance

## Typography System
- **Primary Font**: Poppins (Google Fonts) - friendly, rounded, highly legible
- **Hierarchy**:
  - Page titles: text-4xl/5xl font-bold
  - Section headers: text-2xl/3xl font-semibold
  - Game status/turn indicators: text-xl font-medium (uppercase tracking-wide)
  - Body text: text-base/lg font-normal
  - Letters/gameplay elements: text-3xl/4xl font-bold (monospace for word display)

## Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20
- Consistent spacing creates rhythm: p-6 for cards, gap-4 for grids, my-8 between sections
- Mobile padding: p-4 to p-6
- Desktop padding: p-8 to p-12

## Component Library

### Landing Page
- **Hero Section** (80vh): 
  - Large centered title and tagline
  - Two prominent CTAs: "Create Room" and "Join Room" (w-full md:w-auto, side-by-side on desktop)
  - Background: Subtle gradient or playful illustrated pattern
  - No hero image - keep focus on CTAs and game concept
  
- **How to Play Section**:
  - 3-column grid (grid-cols-1 md:grid-cols-3) with icon-header-description cards
  - Icons: Use Font Awesome icons (fa-users, fa-gamepad, fa-trophy)
  - Each card: p-6, rounded-xl, subtle shadow
  
- **Detailed Rules Section**:
  - Two-column layout (md:grid-cols-2): Game modes on left, Rules on right
  - Use numbered lists with large numbers for steps
  - Highlight key info with background accent panels

### Lobby Screen
- **Desktop**: Two-column layout (sidebar + main)
  - Left sidebar (w-80): Room info, QR code, player list
  - Right main: Game settings, ready status, host controls
  
- **Mobile**: Stacked sections with collapsible QR code

- **QR Code Display**: 
  - Large centered QR (256x256px minimum)
  - Room code displayed below in monospace font (text-3xl)
  - "Share" button for copying link

- **Player List**:
  - Avatar circles with colored borders (w-12 h-12)
  - Name + ready indicator (green checkmark icon)
  - Scrollable if > 6 players

### Game Board
- **Main Play Area**:
  - Hangman SVG drawing: max-w-xs centered, animate stroke progression
  - Masked word display: Large letter boxes (w-12 h-16) with revealed letters, gap-2 spacing
  - Category badge: Top of board, rounded-full px-4 py-2
  
- **Turn Indicator Banner**:
  - Full-width alert at top: "Your Turn!" or "Player X's Turn"
  - Use distinct background treatment for active player
  - Timer display (if enabled): Circular progress indicator

- **Letter Grid**:
  - 26 letter buttons in QWERTY layout (desktop) or alphabetical (mobile)
  - Each button: w-10 h-10 md:w-12 md:h-12, rounded-lg
  - States: Available (border-2), Used-Correct (filled green), Used-Wrong (filled red, strikethrough)

- **Scoreboard** (Desktop sidebar / Mobile bottom sheet):
  - Compact player cards with avatar, name, score
  - Highlight current Word Setter with badge
  - Show wrong guesses remaining: Visual progress bar or icon counter

### Modals & Overlays
- **Word Setter Input Modal**:
  - Centered card (max-w-lg)
  - Category selector: Dropdown or button group
  - Secret word input: Large text field with character counter
  - Prominent "Confirm" button
  
- **Round End Modal**:
  - Reveal word in large text
  - Win/lose status with icon (trophy/X)
  - Score updates with animation
  - "Next Round" button (host only)

### Forms & Inputs
- All text inputs: h-12, rounded-lg, px-4, border-2
- Focus states: ring-2 ring-offset-2
- Buttons: h-12, px-6, rounded-lg, font-semibold, shadow-sm
- Primary actions: Filled with strong background
- Secondary actions: Outlined border-2

## Responsive Breakpoints
- Mobile-first approach
- Key breakpoint: md (768px) for sidebar/stack toggle
- Touch targets minimum 44x44px
- Bottom-sheet pattern for mobile overlays

## Animations
**Use sparingly, purposefully**:
- Letter reveal: Scale + fade in (duration-300)
- Wrong guess: Shake animation on hangman drawing
- Round transitions: Fade-based page transitions (duration-500)
- Turn indicator: Pulse effect for active player
- NO: Continuous background animations, excessive hover effects

## Images
No images required for this application. Focus on clean typography, iconography (Font Awesome), and SVG-based hangman illustration.

## Accessibility
- High contrast text (WCAG AA minimum)
- Keyboard navigation for all interactive elements
- ARIA labels for game state and turn indicators
- Clear focus indicators (ring-2 visible)
- Screen reader announcements for turn changes

## Visual Consistency
- Maintain 8px grid alignment throughout
- Consistent corner radius: rounded-lg (8px) for most elements, rounded-xl (12px) for cards
- Shadow hierarchy: shadow-sm for inputs, shadow-md for cards, shadow-lg for modals
- Border weights: border-2 as standard, border-4 for emphasis