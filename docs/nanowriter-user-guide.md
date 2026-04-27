# Nanowriter User Guide

This guide is for non-technical users who want to install Nanowriter from the file `nanocollective-nanocoder-1.25.2.tgz` and start using it in writer mode.

## What You Need

Before you begin, make sure you have:

- a Mac with internet access
- Node.js installed
- the file `nanocollective-nanocoder-1.25.2.tgz`
- your AI provider login or API key if Nanowriter asks for one on first launch

## Step 1: Check Whether Node.js Is Installed

1. Open the **Terminal** app on your Mac.
2. Type:

```bash
node -v
```

3. Press `Enter`.

If you see a version number, Node.js is installed.

If you get a message saying the command was not found, install Node.js first:

1. Go to [nodejs.org](https://nodejs.org/)
2. Download **Node.js 22 LTS**, ideally version `22.19` or newer
3. Install it with the default options
4. Close Terminal and open it again
5. Run `node -v` one more time

Recommended version: `22.19` or newer.

## Step 2: Open Terminal in the Folder That Contains the `.tgz` File

If your file is on the Desktop, run:

```bash
cd ~/Desktop
```

Then check that the file is there:

```bash
ls
```

You should see `nanocollective-nanocoder-1.25.2.tgz` in the list.

## Step 3: Install Nanowriter

Run this command:

```bash
npm install -g ./nanocollective-nanocoder-1.25.2.tgz
```

What this does:

- `npm install` installs the package
- `-g` means it is installed globally, so you can run it from anywhere
- `./nanocollective-nanocoder-1.25.2.tgz` is the package file you received

If the installation succeeds, you will usually see a message similar to:

```text
added ... packages
```

Warnings are often okay. What matters most is that the install finishes without a fatal error.

## Step 4: Start the App

After installation, start it by running:

```bash
nanocoder
```

If that does not work, close Terminal, open it again, and try:

```bash
nanocoder
```

If it still does not work, see the troubleshooting section below.

## Step 5: First-Time Setup

When Nanowriter starts for the first time, it may ask you to choose or configure a model provider.

Examples include:

- OpenRouter
- OpenAI-compatible providers
- Ollama

Follow the prompts on screen. If you are given an API key by the person who shared this tool with you, enter it when asked.

## Step 6: Switch to Writer Mode

Once the app is open:

1. In the chat input, type:

```text
/tune
```

2. Press `Enter`.
3. Choose **Load Preset**.
4. Select **Writer (minimal)**.
5. Choose **Apply & Close**.

That puts the app into the writer-focused setup.

This writer mode is designed for:

- drafting
- rewriting
- editing
- outlining
- tone changes
- working with existing text files

## Step 7: Start Writing

Once writer mode is active, you can type requests like:

```text
Write a LinkedIn post about sustainable packaging for a professional audience.
```

```text
Rewrite this paragraph to sound clearer and warmer.
```

```text
Turn my notes in @outline.md into a short blog post.
```

You can also ask it to write directly into a Markdown file.

Example:

```text
Write a first draft for a product announcement and save it to announcement.md.
```

## Useful Tips

- Use `@filename` to point Nanowriter to an existing file.
- Ask for an outline first if you are working on a longer document.
- If the result is too formal or too long, ask it to rewrite with a different tone or length.
- If a website cannot be read automatically, copy the important text into a local `.md` file and reference that file instead.

## Troubleshooting

### `nanocoder: command not found`

Try:

```bash
npm bin -g
```

This shows where global npm commands are installed. If needed, close Terminal and open it again after installation.

### Website fetch fails

Sometimes a website blocks automated fetching. If that happens:

- open the website in your browser
- copy the key text into a Markdown file
- ask Nanowriter to use that file instead

### Node version warnings during install

If you see warnings about the Node version, the app may still install, but some features may not work correctly. Updating Node.js usually fixes this.

## Quick Start Summary

If you already know the basics, these are the main commands:

```bash
cd ~/Desktop
npm install -g ./nanocollective-nanocoder-1.25.2.tgz
nanocoder
```

Then inside the app:

```text
/tune
```

Choose:

- `Load Preset`
- `Writer (minimal)`
- `Apply & Close`
