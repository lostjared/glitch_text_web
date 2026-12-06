# Glitch Text

Glitch Text is a browser-based collection of tools for shuffling words, reversing text, converting UTF-8 to hexadecimal, and cleaning up whitespace. All text processing happens locally in your browser.

## Run locally

Open [`index.html`](index.html) in a modern browser with JavaScript enabled. The page uses plain HTML, CSS, and JavaScript and requires no installation or build step.

To serve it over HTTP, run `python3 -m http.server 8000` from the project directory and visit [localhost:8000](http://localhost:8000/).

## Use the tools

1. Select a tool and choose a **Mode** if one is available.
2. Type or paste text into **Input**, or select **Example** to load sample text.
3. Select **Run tool** or press **Ctrl+Enter** (**Command+Enter** on macOS).
4. Select **Copy** to copy the result, or **Use as input** to apply another transformation. If clipboard access is unavailable, **Copy** selects the output for manual copying.

| Tool | What it does |
| --- | --- |
| Shuffle words | Randomizes the order of tokens made up of letters A–Z and digits 0–9. Punctuation is discarded. |
| Scramble words | Uses the same token rules as Shuffle words, then shuffles the middle characters of each token with four or more characters. |
| Reverse text | Reverses the entire input, including spaces, punctuation, and line breaks. |
| Switch case | Converts A–Z letters to uppercase, lowercase, or alternating case. |
| Encode hex | Converts text to UTF-8 bytes and outputs `0x` tokens or a null-terminated C++ byte array. Both formats support reversed byte order. |
| Decode hex | Converts whitespace-separated `0x` byte tokens back to UTF-8 text. Invalid tokens are skipped. |
| Collapse spaces | Replaces each run of spaces, tabs, and line breaks with a single space. |
| Minify text | Collapses the same whitespace as Collapse spaces, plus form feeds and vertical tabs. |

## Project files

- [`index.html`](index.html) contains the page and controls.
- [`style.css`](style.css) defines the layout and appearance.
- [`app.js`](app.js) implements the transformations and handles user input.

## License

[MIT](LICENSE)
