require('dotenv').config();
const OpenAI = require('openai');
const katex = require('katex');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-api-key-here',
  dangerouslyAllowBrowser: true
});

const editor = document.getElementById('editor');
const statusEl = document.getElementById('status');

// Show status message
function showStatus(message, type = 'info') {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
  statusEl.style.display = 'block';

  setTimeout(() => {
    statusEl.style.display = 'none';
  }, 3000);
}

// Render LaTeX inline in the editor
function renderLatex(text) {
  // Match LaTeX expressions wrapped in $ or \[ \]
  // For inline: $...$
  // For display: \[...\] or $$...$$

  const container = document.createElement('div');
  let lastIndex = 0;
  let result = '';

  // Match both inline ($...$) and display ($$...$$) math
  const regex = /\$\$([^\$]+)\$\$|\$([^\$]+)\$/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Add text before the match
    result += escapeHtml(text.substring(lastIndex, match.index));

    const isDisplay = match[0].startsWith('$$');
    const latex = match[1] || match[2];

    try {
      // Render LaTeX with KaTeX
      const rendered = katex.renderToString(latex, {
        throwOnError: false,
        displayMode: isDisplay
      });
      result += rendered;
    } catch (e) {
      // If rendering fails, show the original LaTeX
      result += `<span style="color: #f44336;">${escapeHtml(match[0])}</span>`;
    }

    lastIndex = regex.lastIndex;
  }

  // Add remaining text
  result += escapeHtml(text.substring(lastIndex));

  return result;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Get plain text content from editor
function getEditorText() {
  return editor.textContent || '';
}

// Set editor content with LaTeX rendering
function setEditorContent(text) {
  const rendered = renderLatex(text);
  editor.innerHTML = rendered;

  // Move cursor to the end
  const range = document.createRange();
  const sel = window.getSelection();

  // Find the last text node
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  let lastNode = null;
  while (walker.nextNode()) {
    lastNode = walker.currentNode;
  }

  if (lastNode) {
    range.setStart(lastNode, lastNode.length);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }
}

// Format text with OpenAI
async function formatText(text) {
  try {
    showStatus('Formatting with AI...', 'info');

    const response = await openai.chat.completions.create({
      model: 'gpt-5-nano',
      messages: [
        {
          role: 'system',
          content: 'You are a LaTeX formatting assistant. Convert mathematical notation in plain text to proper LaTeX format wrapped in $ delimiters. Use $...$ for inline math and $$...$$ for display math (equations on their own line). Only format mathematical expressions, equations, and symbols. Preserve regular text as-is. Return ONLY the formatted text with $ delimiters around math expressions.'
        },
        {
          role: 'user',
          content: text
        }
      ],
      max_completion_tokens: 500
    });

    const formattedText = response.choices[0].message.content.trim();
    showStatus('Formatted successfully!', 'success');
    return formattedText;

  } catch (error) {
    console.error('OpenAI API Error:', error);
    showStatus(`Error: ${error.message}`, 'error');
    return text; // Return original text on error
  }
}

// Handle hotkey press (Ctrl+Shift+F or Cmd+Shift+F)
document.addEventListener('keydown', async (event) => {
  const isMac = process.platform === 'darwin';
  const modifierKey = isMac ? event.metaKey : event.ctrlKey;

  if (modifierKey && event.shiftKey && event.key === 'F') {
    event.preventDefault();

    const textToFormat = getEditorText();

    if (!textToFormat.trim()) {
      showStatus('No text to format', 'error');
      return;
    }

    // Format the text
    const formattedText = await formatText(textToFormat);

    // Render with LaTeX
    setEditorContent(formattedText);

    // Save to localStorage
    localStorage.setItem('notesContent', formattedText);

    editor.focus();
  }
});

// Auto-save to localStorage
editor.addEventListener('input', () => {
  const content = getEditorText();
  localStorage.setItem('notesContent', content);
});

// Load saved content on startup
window.addEventListener('DOMContentLoaded', () => {
  const savedContent = localStorage.getItem('notesContent');
  if (savedContent) {
    setEditorContent(savedContent);
  }
});

console.log('STEM Notes App loaded successfully!');
console.log('Press Ctrl+Shift+F (Cmd+Shift+F on Mac) to format text with AI');
