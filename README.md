# Nanocoder

A local-first CLI coding agent built by the [Nano Collective](https://github.com/Nano-Collective) — a community collective building AI tooling not for profit, but for the community. Everything we build is open, transparent, and driven by the people who use it. AI done right.

Nanocoder brings the power of agentic coding tools like Claude Code and Gemini CLI to local models or controlled APIs like OpenRouter. Built with privacy and control in mind, it supports multiple AI providers with tool support for file operations and command execution.

![Example](./.github/assets/example.gif)

---
![Build Status](https://github.com/Nano-Collective/nanocoder/raw/main/badges/build.svg)
![Coverage](https://github.com/Nano-Collective/nanocoder/raw/main/badges/coverage.svg)
![Version](https://github.com/Nano-Collective/nanocoder/raw/main/badges/npm-version.svg)
![NPM Downloads](https://github.com/Nano-Collective/nanocoder/raw/main/badges/npm-downloads-monthly.svg)
![NPM License](https://github.com/Nano-Collective/nanocoder/raw/main/badges/npm-license.svg)
![Repo Size](https://github.com/Nano-Collective/nanocoder/raw/main/badges/repo-size.svg)
![Stars](https://github.com/Nano-Collective/nanocoder/raw/main/badges/stars.svg)
![Forks](https://github.com/Nano-Collective/nanocoder/raw/main/badges/forks.svg)

## Quick Start

```bash
npm install -g @nanocollective/nanocoder
nanocoder
```

Also available via [Homebrew](docs/getting-started/installation.md#homebrew-macoslinux) and [Nix Flakes](docs/getting-started/installation.md#nix-flakes).

### CLI Flags

Specify provider and model directly:

```bash
# Non-interactive mode with specific provider/model
nanocoder --provider openrouter --model google/gemini-3.1-flash run "analyze src/app.ts"

# Interactive mode starting with specific provider
nanocoder --provider ollama --model llama3.1

# Flags can appear before or after 'run' command
nanocoder run --provider openrouter "refactor database module"
```

## Documentation

Full documentation is available online at **[docs.nanocollective.org](https://docs.nanocollective.org/nanocoder/docs)** or in the [docs/](docs/) folder:

- **[Getting Started](docs/getting-started/index.md)** - Installation, setup, and first steps
- **[Configuration](docs/configuration/index.md)** - AI providers, MCP servers, preferences, logging, timeouts
- **[Features](docs/features/index.md)** - Custom commands, checkpointing, development modes, task management, and more
- **[Commands Reference](docs/features/commands.md)** - Complete list of built-in slash commands
- **[Keyboard Shortcuts](docs/features/keyboard-shortcuts.md)** - Full shortcut reference
- **[Community](docs/community.md)** - Contributing, Discord, and how to help

## Community

The Nano Collective is a community collective building AI tooling for the community, not for profit. We'd love your help!

- **Contributing**: See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup and guidelines
- **Discord**: [Join our server](https://discord.gg/ktPDV6rekE) to connect with other users and contributors
- **GitHub**: Open issues or join discussions on our repository


## Using Nanowriter

Nanowriter is the writing-focused setup inside Nanocoder. It is useful for drafting, rewriting, outlining, polishing, and source-aware document work.

### Start Nanowriter

1. From this repository, install dependencies, build the app, and start Nanocoder:

   ```bash
   pnpm install
   pnpm run build
   pnpm run start
   ```

2. Configure a model provider if this is your first run.
3. In the chat input, type `/tune`.
4. Select `Load Preset`.
5. Choose `Writer (minimal)`.
6. Press `Apply & Close`.

This preset enables:

- the `writer` prompt variant
- the `minimal` tool profile for a quieter writing workflow
- writer-oriented model parameters tuned for drafting and revision

### What To Do Next

Once the writer preset is active, you can use Nanocoder like a writing partner. For example:

```text
Draft a 700-word introduction about renewable energy policy for a general audience.
```

```text
Rewrite this section to sound clearer and more professional, but keep the meaning.
```

```text
Turn my notes in @outline.md into a blog post with a friendly tone.
```

```text
Review @report.md and suggest structural improvements before rewriting anything.
```

### Tips

- Use `@filename` to point Nanowriter at drafts, notes, or source documents.
- Ask for an outline first if you are working on a long piece.
- Ask for a light edit, full rewrite, tone shift, summary, or expansion depending on what you need.
- If you need broader research or more project context, open `/tune` again and switch the tool profile from `minimal` to `full`.

prompt i use to creat post: 
Use @mira-linkedin-test-prompt.md and create the LinkedIn posts now. Write the posts directly into a markdown file, not only in chat.