import type { PlasmoCSConfig } from "plasmo"

import {
  addDownloadRecord,
  getFormatExtension,
  getFormatMimeType,
  getSettings,
  SETTINGS_KEY
} from "../lib/storage"
import type { AppLanguage, OutputFormat } from "../lib/storage"

export const config: PlasmoCSConfig = {
  matches: ["https://chatgpt.com/*", "https://chat.openai.com/*"],
  run_at: "document_idle"
}

const AUDIO_CAPTURE_MESSAGE = "CHATGPT_AUDIO_DOWNLOADER_CAPTURED"
const ROOT_ID = "chatgpt-audio-downloader-root"

type CapturedAudio = {
  id: string
  url: string
  mimeType: string
  extension: string
  byteLength: number
  capturedAt: number
  buffer: ArrayBuffer
}

let latestAudio: CapturedAudio | null = null
let root: HTMLDivElement | null = null
let button: HTMLButtonElement | null = null
let meta: HTMLDivElement | null = null
let language: AppLanguage = "system"

type Locale = "en" | "zh-Hans"

const translations: Record<Locale, { button: string; title: string; captured: string }> = {
  en: {
    button: "Download read-aloud audio",
    title: "Click ChatGPT's Read aloud first, then download the latest captured audio.",
    captured: "Captured"
  },
  "zh-Hans": {
    button: "下载朗读音频",
    title: "请先点击 ChatGPT 的朗读，再下载最新捕获的音频。",
    captured: "已捕获"
  }
}

function getSystemLocale(): Locale {
  return navigator.language.toLowerCase().startsWith("zh") ? "zh-Hans" : "en"
}

function resolveLocale(value: AppLanguage): Locale {
  return value === "system" ? getSystemLocale() : value
}

function t() {
  return translations[resolveLocale(language)]
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function sanitizeFilenamePart(value: string): string {
  return value
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
}

function buildFilename(audio: CapturedAudio): string {
  const title = sanitizeFilenamePart(document.title.replace(/\s*\|\s*ChatGPT\s*$/i, "")) || "conversation"
  const date = new Date(audio.capturedAt)
    .toISOString()
    .replace(/[:.]/g, "-")
    .replace("T", "_")
    .slice(0, 19)
  return `${title}-${date}.${audio.extension || "mp3"}`
}

function buildOutputFilename(audio: CapturedAudio, outputFormat: OutputFormat): string {
  return buildFilename({
    ...audio,
    extension: getFormatExtension(outputFormat)
  })
}

async function downloadLatestAudio() {
  if (!latestAudio) return

  const settings = await getSettings()
  const outputFormat = settings.outputFormat
  const filename = buildOutputFilename(latestAudio, outputFormat)
  const blob = new Blob([latestAudio.buffer.slice(0)], { type: getFormatMimeType(outputFormat) })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.style.display = "none"
  document.documentElement.appendChild(anchor)
  anchor.click()
  anchor.remove()

  await addDownloadRecord({
    id: `${latestAudio.id}-${Date.now()}`,
    filename,
    title: sanitizeFilenamePart(document.title.replace(/\s*\|\s*ChatGPT\s*$/i, "")) || "ChatGPT conversation",
    pageUrl: window.location.href,
    sourceUrl: latestAudio.url,
    byteLength: latestAudio.byteLength,
    originalMimeType: latestAudio.mimeType,
    originalExtension: latestAudio.extension,
    outputFormat,
    downloadedAt: Date.now()
  })

  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function ensureUi() {
  if (root) return

  root = document.createElement("div")
  root.id = ROOT_ID
  root.style.cssText = [
    "position:fixed",
    "right:22px",
    "bottom:92px",
    "z-index:2147483646",
    "display:none",
    "font-family:ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
    "color:#0f172a"
  ].join(";")

  button = document.createElement("button")
  button.type = "button"
  button.textContent = t().button
  button.title = t().title
  button.style.cssText = [
    "border:1px solid rgba(15,23,42,0.14)",
    "border-radius:16px",
    "background:rgba(255,255,255,0.96)",
    "box-shadow:0 16px 42px rgba(15,23,42,0.22)",
    "backdrop-filter:blur(12px)",
    "padding:11px 14px",
    "font-size:14px",
    "font-weight:650",
    "line-height:1",
    "cursor:pointer",
    "color:#0f172a"
  ].join(";")
  button.addEventListener("click", downloadLatestAudio)

  meta = document.createElement("div")
  meta.style.cssText = [
    "margin-top:7px",
    "padding:6px 9px",
    "border-radius:999px",
    "background:rgba(15,23,42,0.76)",
    "color:white",
    "font-size:11px",
    "text-align:center",
    "box-shadow:0 8px 22px rgba(15,23,42,0.16)"
  ].join(";")

  root.append(button, meta)
  document.documentElement.appendChild(root)
}

function render() {
  ensureUi()
  if (!root || !button || !meta) return

  if (!latestAudio) {
    root.style.display = "none"
    return
  }

  root.style.display = "block"
  button.textContent = t().button
  button.title = t().title
  meta.textContent = `${t().captured} ${formatBytes(latestAudio.byteLength)}`
}

async function syncLanguage() {
  const settings = await getSettings()
  language = settings.language
  render()
}

window.addEventListener("message", (event) => {
  if (event.source !== window || event.origin !== window.location.origin) return
  const data = event.data
  if (!data || data.source !== "chatgpt-audio-downloader" || data.type !== AUDIO_CAPTURE_MESSAGE) return

  const payload = data.payload as CapturedAudio | undefined
  if (!payload?.buffer || !(payload.buffer instanceof ArrayBuffer)) return

  latestAudio = payload
  render()
})

ensureUi()
syncLanguage()
chrome.storage.local.onChanged.addListener((changes) => {
  if (changes[SETTINGS_KEY]) syncLanguage()
})

export {}
