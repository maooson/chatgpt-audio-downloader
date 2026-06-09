import type { PlasmoCSConfig } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: ["https://chatgpt.com/*", "https://chat.openai.com/*"],
  world: "MAIN",
  run_at: "document_start"
}

const AUDIO_CAPTURE_MESSAGE = "CHATGPT_AUDIO_DOWNLOADER_CAPTURED"
const MIN_AUDIO_BYTES = 1024

function getMimeExtension(mimeType: string): string {
  const normalized = mimeType.toLowerCase()
  if (normalized.includes("mpeg") || normalized.includes("mp3")) return "mp3"
  if (normalized.includes("wav")) return "wav"
  if (normalized.includes("ogg")) return "ogg"
  if (normalized.includes("webm")) return "webm"
  if (normalized.includes("mp4") || normalized.includes("m4a")) return "m4a"
  return "mp3"
}

function isLikelyReadAloudUrl(url: string): boolean {
  const normalized = url.toLowerCase()
  return (
    normalized.includes("/backend-api/synthesize") ||
    normalized.includes("/backend-api/audio") ||
    (normalized.includes("/conversation") && normalized.includes("audio")) ||
    normalized.includes("text-to-speech") ||
    normalized.includes("tts")
  )
}

function shouldCaptureAudio(url: string, mimeType: string, byteLength: number): boolean {
  if (byteLength < MIN_AUDIO_BYTES) return false
  const normalizedMime = mimeType.toLowerCase()
  return normalizedMime.startsWith("audio/") || isLikelyReadAloudUrl(url)
}

function emitAudio(url: string, mimeType: string, buffer: ArrayBuffer) {
  if (!shouldCaptureAudio(url, mimeType, buffer.byteLength)) return

  window.postMessage(
    {
      source: "chatgpt-audio-downloader",
      type: AUDIO_CAPTURE_MESSAGE,
      payload: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        url,
        mimeType: mimeType || "audio/mpeg",
        extension: getMimeExtension(mimeType || "audio/mpeg"),
        byteLength: buffer.byteLength,
        capturedAt: Date.now(),
        buffer
      }
    },
    window.location.origin,
    [buffer]
  )
}

async function captureBlob(url: string, blob: Blob) {
  try {
    const buffer = await blob.arrayBuffer()
    emitAudio(url, blob.type || "audio/mpeg", buffer)
  } catch (error) {
    console.warn("[ChatGPT Audio Downloader] Failed to capture read-aloud blob:", error)
  }
}

async function captureResponse(url: string, response: Response) {
  try {
    const mimeType = response.headers.get("content-type") || ""
    if (!mimeType.toLowerCase().startsWith("audio/") && !isLikelyReadAloudUrl(url)) return

    const clone = response.clone()
    const blob = await clone.blob()
    await captureBlob(url, blob)
  } catch (error) {
    console.warn("[ChatGPT Audio Downloader] Failed to capture read-aloud response:", error)
  }
}

if (!(window as any).__chatgpt_audio_downloader_hooked) {
  ;(window as any).__chatgpt_audio_downloader_hooked = true

  const originalFetch = window.fetch.bind(window)
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url
    const response = await originalFetch(input, init)
    captureResponse(url, response)
    return response
  }

  const originalCreateObjectURL = URL.createObjectURL.bind(URL)
  URL.createObjectURL = (object: Blob | MediaSource) => {
    const objectUrl = originalCreateObjectURL(object)
    if (object instanceof Blob && object.type.toLowerCase().startsWith("audio/")) {
      captureBlob(objectUrl, object)
    }
    return objectUrl
  }

  const originalOpen = XMLHttpRequest.prototype.open
  const originalSend = XMLHttpRequest.prototype.send

  XMLHttpRequest.prototype.open = function(method: string, url: string | URL, async?: boolean, username?: string | null, password?: string | null) {
    ;(this as any).__chatgpt_audio_downloader_url = typeof url === "string" ? url : url.toString()
    return originalOpen.call(this, method, url, async ?? true, username ?? null, password ?? null)
  }

  XMLHttpRequest.prototype.send = function(body?: Document | XMLHttpRequestBodyInit | null) {
    this.addEventListener("loadend", () => {
      try {
        const url = (this as any).__chatgpt_audio_downloader_url || ""
        const mimeType = this.getResponseHeader("content-type") || ""
        if (!mimeType.toLowerCase().startsWith("audio/") && !isLikelyReadAloudUrl(url)) return

        if (this.response instanceof Blob) {
          captureBlob(url, this.response)
        } else if (this.response instanceof ArrayBuffer) {
          emitAudio(url, mimeType || "audio/mpeg", this.response.slice(0))
        }
      } catch (error) {
        console.warn("[ChatGPT Audio Downloader] Failed to capture read-aloud XHR:", error)
      }
    })

    return originalSend.call(this, body)
  }
}

export {}
