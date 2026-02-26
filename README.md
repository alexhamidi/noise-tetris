# Noise Tetris

A modern Tetris game with visual noise effects and customizable board heights. Built with Next.js, React, and TypeScript.

## Features

- **Classic Tetris gameplay** with smooth controls
- **Visual noise effects** on blocks for unique aesthetics  
- **Customizable board height** (adjustable from settings)
- **Score tracking** with level progression
- **Next piece preview** 
- **Responsive design** for desktop and mobile
- **Local storage** for settings persistence

## Controls

- **Arrow Keys**: Move left/right, rotate, soft drop
- **Space**: Hard drop
- **Settings**: Adjust board height (5-20 rows)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Open [http://localhost:3000](http://localhost:3000)** to play

## Tech Stack

- **Next.js 16** with App Router
- **React 19** with TypeScript
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Custom hooks** for game logic

## Game Logic

The game implements standard Tetris mechanics:
- 7 different tetromino pieces (I, O, T, S, Z, J, L)
- Line clearing with score multipliers
- Increasing speed with level progression
- Collision detection and boundary checking
- Game over detection

Built with modern React patterns using custom hooks for clean separation of game logic and UI components.
