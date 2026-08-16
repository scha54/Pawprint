# 🐾 PawPrint RPG Card Generator

PawPrint is an AI-powered tabletop RPG character card generator for dog owners. By uploading a photo of their dog and answering a short personality quiz, users can forge a high-fidelity RPG card complete with customized stats, unique abilities, comedic weaknesses, and a custom lore backstory.

The project features a client-side implementation of the Google Gemini API, a persistent roster of saved cards, and an interactive Battle Arena where dogs can face off against each other or challenge legendary AI opponents.

---

## ✨ Features

- **🧙‍♂️ Personality Quiz**: 5 interactive questions to gauge your dog's temperament (sleeping style, doorbell response, walks behavior, etc.) which influence their statistics and RPG class.
- **🎨 AI-Powered Card Forging**: Analyzes the dog's picture and personality questions using **Gemini 2.5 Flash** (or a fallback offline simulator) to generate names, breeds, class, rarity, abilities, and origin stories.
- **💾 Persistent Deck Roster**: Cards are stored locally in the browser's `localStorage` using persistent Base64 image compression, keeping your roster intact even after page reloads.
- **🔍 Roster Search & Management**: Easily filter cards by RPG Class or Rarity, search by name or breed, and sort by date created, stat strength, or alphabetically.
- **🔗 card Sharing**: Share individual dog cards via unique query-string URLs (`?card=...`). Recipients can view the shared card and import it directly into their own roster with a single click.
- **⚔️ Battle Arena (Solo & VS)**: Duel your dogs using a deterministic turn-based simulator. If you only have one card (or none), you can fight against or watch battles between legendary AI Bosses:
  - **The Dreaded Vacuum** (*Chaos Devourer*)
  - **Sir Mailman** (*Letter Knight*)
  - **Buster Squirrel** (*Treetop Rogue*)
- **🌓 Dark/Light Themes**: Modern dark and light mode UI powered by custom CSS and Tailwind CSS.

---

## 🚀 Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + Vanilla CSS Custom Tokens
- **AI Core**: Google Generative AI SDK (`@google/generative-ai`)
- **Icons**: Lucide React
- **Exporting**: `html-to-image` (for saving cards as PNG files)
- **Testing**: Vitest

---

## 🛠️ Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)

### Installation

1. Clone the repository and navigate to the project directory:
   ```bash
   cd Pawprint
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure your API key:
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Open `.env` and replace `YOUR_GEMINI_API_KEY` with your actual Google Gemini API Key.
   *(Note: If no API key is provided, the application will run in Demo Mode and generate mock cards locally without calling the API).*

### Development

To launch the local development server with Hot Module Replacement (HMR):
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

### Production Build

To compile and package the application for production:
```bash
npm run build
```
The compiled files will be output to the `dist` folder. You can preview the production build locally using:
```bash
npm run preview
```

### Testing

To run the automated unit tests once:
```bash
npm run test
```

---

## 📂 Project Structure

```text
src/
├── __tests__/          # Vitest unit test files
│   ├── scoring.test.ts  # Battle arena simulation tests
│   └── storage.test.ts  # LocalStorage utility tests
├── assets/             # Logo and static graphic assets
├── components/         # React components
│   ├── BattleArena.tsx # Battle Arena logic and UI
│   ├── CharacterCard.tsx # RPG card design and action buttons
│   ├── GenerationScreen.tsx # Animated card forging loader
│   ├── ImageUploader.tsx # Photo selection & canvas base64 compressor
│   ├── LandingPage.tsx # Hero layout, roster controls, and roster cards
│   ├── QuestionCard.tsx # Personality quiz wizard
│   └── ThemeToggle.tsx # Theme switching button
├── services/
│   └── gemini.ts       # Gemini API client wrapper & local fallback generator
├── types/
│   ├── character.ts    # Rarity, Stats, and Character interfaces
│   └── questions.ts    # Personality quiz question configuration
└── utils/
    ├── scoring.ts      # Battle logic, advantages, and damage calculations
    └── storage.ts      # LocalStorage helpers for saved dogs and theme settings
```

---

## 🛡️ Security Note

This app accesses the Gemini API directly from the client side using Vite environment variables. While convenient for serverless static hosting, this exposes your API key in production client-side bundles. For public productions, it is highly recommended to proxy requests through an API endpoint or Serverless Function.
