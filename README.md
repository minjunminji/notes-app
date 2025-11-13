# STEM Notes App - MVP

A simple Electron-based note-taking app with AI-powered math formatting using OpenAI.

## Features

- Simple text editor for note-taking
- **Hotkey-triggered AI formatting** (Ctrl+Shift+F or Cmd+Shift+F on Mac)
- Automatically formats mathematical expressions using OpenAI GPT-3.5
- Auto-saves notes to local storage

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure OpenAI API Key

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Then edit `.env` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-your-actual-api-key-here
```

Get your API key from: https://platform.openai.com/api-keys

### 3. Run the App

```bash
npm start
```

## How to Use

1. **Type your notes** normally in the editor
2. **Select text** you want to format (or leave nothing selected to format all text)
3. **Press Ctrl+Shift+F** (or Cmd+Shift+F on Mac)
4. The AI will format mathematical expressions automatically!

### Example

**Before formatting:**
```
x2+2x+3>=5
The quadratic formula is x=(-b+-sqrt(b2-4ac))/(2a)
```

**After pressing Ctrl+Shift+F:**
```
x² + 2x + 3 ≥ 5
The quadratic formula is x = (-b ± √(b² - 4ac)) / (2a)
```

## Cost Estimate

Using GPT-3.5-turbo:
- ~$0.0005-0.001 per formatting request
- Very affordable for personal use

## Project Structure

```
notesapp/
├── main.js          # Electron main process
├── index.html       # App UI
├── renderer.js      # Frontend logic + OpenAI integration
├── package.json     # Dependencies
└── .env            # API key (create this)
```

## Future Improvements

- Add rich text editor (Tiptap or Lexical)
- LaTeX rendering with KaTeX
- Cloud sync with Supabase
- Mobile app for image uploads
- Better text selection and formatting options

## Troubleshooting

**"Error: Invalid API key"**
- Make sure you've created a `.env` file
- Check that your API key is correct
- Ensure you have credits in your OpenAI account

**"Module not found"**
- Run `npm install` to install dependencies

**Hotkey not working**
- Make sure the editor is focused (click in the text area)
- Try both Ctrl+Shift+F and Cmd+Shift+F depending on your OS
