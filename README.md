# Hangman Party

A real-time multiplayer Hangman word game where players compete against each other or team up against the computer.

## Features

### Game Modes
- **1v1 Mode**: Two players take turns - one sets the word, the other guesses
- **Group Mode**: 2-8 players compete with rotating word setter role
- **Play Against Computer (Coop)**: All players work together to guess words selected by the computer

### Gameplay
- Create or join rooms via QR code or room code
- Turn-based letter guessing with score tracking
- Keyboard support - type letters directly to guess
- Solve the word early for bonus points
- Real-time updates for all players

### Computer Opponent Settings
- **Difficulty Levels**: Easy, Medium, Hard
- **Word Categories**: Movies, Animals, Countries, Food, Sports, Music, Science, History, Technology, Nature

### Scoring
- +2 points per correct letter guess
- +10 points for solving the entire word
- +5 points to all guessers when the round is won
- +10 points to the word setter when guessers fail

## How to Play

1. **Create a Room**: Enter your name and configure game settings
2. **Share the Room**: Use the QR code or room code to invite friends
3. **Ready Up**: All players mark themselves ready
4. **Start Game**: Host starts the game when everyone is ready
5. **Set Words / Guess Letters**: Take turns setting words and guessing letters
6. **Win Rounds**: Guess the word before running out of tries

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, Express, Socket.IO
- **Real-time**: WebSocket-based game state synchronization
- **Validation**: Zod schemas for type-safe data handling

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app runs on port 5003 with both frontend and backend served together.

## Docker Deployment

### Run Locally with Docker

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build and run manually
docker build -t hangman-party .
docker run -p 5003:5003 -e SESSION_SECRET=your-secret-key hangman-party
```

The app will be available at `http://localhost:5003`

### Host on Cloud Platforms

**Railway:**
1. Push to GitHub
2. Connect repo to Railway
3. Railway auto-detects Dockerfile and deploys

**Fly.io:**
```bash
fly launch
fly deploy
```

**DigitalOcean App Platform:**
1. Connect GitHub repo
2. Select Dockerfile as build type
3. Deploy

**Any VPS (Ubuntu):**
```bash
# Install Docker
curl -fsSL https://get.docker.com | sh

# Clone and run
git clone <your-repo>
cd hangman-party
docker-compose up -d
```

## License

[MIT](LICENSE)
