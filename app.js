(() => {
  "use strict";

  const utf8Encoder = new TextEncoder();
  const utf8Decoder = new TextDecoder("utf-8", { ignoreBOM: true });
  const graphemes = typeof Intl.Segmenter === "function" ? new Intl.Segmenter() : null;

  function words(text) {
    return text.match(/[a-z0-9]+/gi) ?? [];
  }

  function shuffle(items) {
    for (let index = items.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [items[index], items[other]] = [items[other], items[index]];
    }
    return items;
  }

  function scrambleWord(word) {
    if (word.length < 4) return word;
    const interior = shuffle(word.slice(1, -1).split("")).join("");
    return word[0] + interior + word.at(-1);
  }

  function reverseText(text) {
    const characters = graphemes
      ? Array.from(graphemes.segment(text), ({ segment }) => segment)
      : Array.from(text);
    return characters.reverse().join("");
  }

  function switchCase(text, mode) {
    let upper = mode === "upper" || mode === "ucase";
    const alternate = mode === "upper" || mode === "lower";
    return text.replace(/[a-z]/gi, letter => {
      const result = upper ? letter.toUpperCase() : letter.toLowerCase();
      if (alternate) upper = !upper;
      return result;
    });
  }

  function encodeHex(text, mode) {
    const bytes = utf8Encoder.encode(text);
    if (mode === "rev" || mode === "rev-cpp") bytes.reverse();

    const tokens = Array.from(bytes, byte => `0x${byte.toString(16).padStart(2, "0").toUpperCase()}`);
    if (mode === "cpp" || mode === "rev-cpp") {
      tokens.push("0x0");
      return `unsigned char arr[] = {${tokens.join(",")}};\n`;
    }
    return tokens.length ? tokens.join(" ") + " " : "";
  }

  function decodeHex(text) {
    const bytes = [];
    for (const token of text.split(/[ \t\r\n\v\f]+/)) {
      if (!/^0x[0-9a-f]+$/i.test(token)) continue;
      const byte = Number.parseInt(token.slice(2), 16);
      if (byte <= 0xff) bytes.push(byte);
    }
    return utf8Decoder.decode(Uint8Array.from(bytes));
  }

  const wordExample = "Glitch text shuffles words, letters, and 1234.";
  const spaceExample = "Glitch   text\n\twith   extra\tspaces.";
  const tools = {
    shuffle: {
      title: "Shuffle words",
      description: "Randomize the order of words and numbers. Punctuation is discarded.",
      example: wordExample,
      run: text => shuffle(words(text)).join(" ") + "\n",
    },
    scramble: {
      title: "Scramble words",
      description: "Shuffle the middle of each word while keeping its first and last characters. Punctuation is discarded.",
      example: wordExample,
      run: text => words(text).map(scrambleWord).join(" ") + "\n",
    },
    reverse: {
      title: "Reverse text",
      description: "Reverse the full input, including spaces, punctuation, and line breaks.",
      example: "Hello, world!\nGlitch text ⚡",
      run: reverseText,
    },
    case: {
      title: "Switch case",
      description: "Alternate the case of A–Z letters or convert them all to one case.",
      example: "Glitch Text 123!",
      modes: [
        ["upper", "Alternate, starting uppercase"],
        ["lower", "Alternate, starting lowercase"],
        ["ucase", "All uppercase"],
        ["lcase", "All lowercase"],
      ],
      run: switchCase,
    },
    encode: {
      title: "Encode hex",
      description: "Turn UTF-8 bytes into hex tokens or a C++ byte array.",
      example: "Glitch ⚡",
      modes: [
        ["tokens", "Hex tokens"],
        ["rev", "Reversed hex tokens"],
        ["cpp", "C++ byte array"],
        ["rev-cpp", "Reversed C++ byte array"],
      ],
      run: encodeHex,
    },
    decode: {
      title: "Decode hex",
      description: "Read space-separated 0x byte tokens as UTF-8. Invalid tokens are skipped.",
      example: "0x47 0x6C 0x69 0x74 0x63 0x68 0x20 0xE2 0x9A 0xA1",
      run: decodeHex,
    },
    skip: {
      title: "Collapse spaces",
      description: "Replace each run of spaces, tabs, and line breaks with a single space.",
      example: spaceExample,
      run: text => text.replace(/[ \t\r\n]+/g, " "),
    },
    minify: {
      title: "Minify text",
      description: "Collapse whitespace like Collapse spaces, including form feeds and vertical tabs.",
      example: "Glitch\v\ttext\n\nwith\fextra whitespace.",
      run: text => text.replace(/[ \t\r\n\v\f]+/g, " "),
    },
  };

  const form = document.getElementById("workspace");
  const title = document.getElementById("tool-title");
  const description = document.getElementById("tool-description");
  const options = document.getElementById("tool-options");
  const mode = document.getElementById("tool-option");
  const input = document.getElementById("input");
  const output = document.getElementById("output");
  const clear = document.getElementById("clear");
  const copy = document.getElementById("copy");
  const reuse = document.getElementById("reuse");
  const status = document.getElementById("status");
  const selectedModes = new Map();
  let result = null;

  function selectedTool() {
    return form.elements.tool.value;
  }

  function updateTool() {
    const key = selectedTool();
    const tool = tools[key];
    title.textContent = tool.title;
    description.textContent = tool.description;
    mode.replaceChildren(...(tool.modes ?? []).map(([value, label]) => new Option(label, value)));
    if (selectedModes.has(key)) mode.value = selectedModes.get(key);
    options.hidden = !tool.modes;
  }

  function markPreviousResult() {
    if (result !== null) status.textContent = "Showing previous result.";
  }

  function updateInput() {
    clear.disabled = input.value.length === 0;
    markPreviousResult();
  }

  function setInput(text) {
    input.value = text;
    updateInput();
    input.focus();
  }

  form.addEventListener("change", event => {
    if (event.target.name === "tool") {
      updateTool();
      markPreviousResult();
    } else if (event.target === mode) {
      selectedModes.set(selectedTool(), mode.value);
      markPreviousResult();
    }
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    result = tools[selectedTool()].run(input.value, mode.value);
    output.value = result;
    copy.disabled = reuse.disabled = result.length === 0;
    status.textContent = result.length ? "Output ready." : "The result is empty.";
  });

  form.addEventListener("keydown", event => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  input.addEventListener("input", updateInput);
  document.getElementById("example").addEventListener("click", () => setInput(tools[selectedTool()].example));
  clear.addEventListener("click", () => setInput(""));
  reuse.addEventListener("click", () => setInput(result));

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(result);
      status.textContent = "Copied to clipboard.";
    } catch {
      output.focus();
      output.select();
      status.textContent = "Output selected. Use your browser’s copy command.";
    }
  });

  updateTool();
  updateInput();
})();
