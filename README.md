# PenguinOS 95

PenguinOS 95 is a React + Tailwind web app that simulates a retro 1990s operating system for exploring the Penguin Little Black Classics collection.

## Overview

This project combines a vintage desktop interface with a personalized reading workspace:

- Windows-style desktop shell with draggable windows and taskbar
- Book-centric browsing with cover-first cards and detail panels
- Shelf tracking (read status, ratings, reviews) with persistent local storage
- Graph-based cluster view for relationship exploration
- Explorer-style navigation by author, genre, and status
- System-style interactions including boot sequence, context menus, and sounds

## Core Features

### OS Simulation

- Boot screen with animated loading phases
- Draggable, focusable, minimizable, closable windows
- Z-index window management and active window state
- Desktop icons with double-click open behavior
- Right-click context menus on desktop and books
- Taskbar with open window list and live clock
- Penguin menu launcher
- Command launcher (`Ctrl+Space`)

### Book Experience

- Dataset of 80 Penguin Little Black Classics
- Real or styled cover rendering with fallback generation
- Book detail view with metadata, moods, intensity, and weirdness
- Daily issue random picks
- Random opener and search module
- Author and genre filtering

### Personalization

- Mark books as read/unread
- Add star ratings and text reviews
- My Shelf sorting and reading progress
- Insights view for reading and rating analytics
- Reading streak and achievement milestones
- Recommendation signal for next read
- Wallpaper, icon style, density, scanline, and sound preferences
- Profile export/import backup

## Tech Stack

- React (functional components, hooks)
- Tailwind CSS
- Vite
- Lucide React (monochrome icons)
- LocalStorage for persistence

## Book Data Schema

Each book in `src/data/books.json` follows:

```json
{
  "id": 1,
  "title": "string",
  "author": "string",
  "isbn": "string",
  "year": 0,
  "description": "string",
  "moods": ["string"],
  "tags": ["string"],
  "intensity": 1,
  "weirdness": 1,
  "cover": "string"
}
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run development server

```bash
npm run dev
```

### 3. Create production build

```bash
npm run build
```

### 4. Preview production build

```bash
npm run preview
```

## Keyboard Shortcuts

- `Ctrl+Space`: Open Quick Launcher
- `Ctrl+K`: Open Search
- `Ctrl+,`: Open Settings
- `Ctrl+Shift+G`: Open Graph View
- `Alt+1`: Open Library
- `Alt+2`: Open My Shelf
- `Alt+3`: Open Review Desk

## Persistence Keys

Application state is stored in `localStorage` using `penguinos95.*` keys, including:

- system preferences
- workspace windows/layout
- shelf metadata (read/rating/review)
- explorer and graph state
- recent launches and achievements

---