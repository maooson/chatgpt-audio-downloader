# ChatGPT Audio Downloader

A small Plasmo browser extension that captures ChatGPT read-aloud audio on `chatgpt.com` and exposes a download button for the latest captured audio.

## Features

- Capture ChatGPT read-aloud audio from `chatgpt.com` and `chat.openai.com`.
- Floating download button after audio is captured.
- Redesigned side panel with local download history and settings.
- Settings for preferred output format: `mp3`, `aac`, or `opus`.
- Language switch: system, English, or Chinese.
- Theme switch: system, light, or dark.
- Help & Support section with reward/support QR code.

## Usage

1. Load the extension in Chrome from `build/chrome-mv3-dev` or `build/chrome-mv3-prod`.
2. Open a ChatGPT conversation.
3. Click ChatGPT's `Read aloud` action on a message.
4. When audio is captured, click the floating download button. The button text follows the extension language setting.
5. Open the extension side panel to view history, change settings, or access support.

## Format note

The extension captures ChatGPT's original read-aloud stream. The output format setting controls the preferred downloaded filename extension and MIME type. It does not bundle a heavy transcoder such as ffmpeg.wasm.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run package
```
