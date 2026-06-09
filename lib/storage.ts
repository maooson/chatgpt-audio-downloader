export type OutputFormat = "aac" | "mp3" | "opus"
export type AppLanguage = "system" | "en" | "zh-Hans"
export type AppTheme = "system" | "light" | "dark"

export type AudioDownloadRecord = {
  id: string
  filename: string
  title: string
  pageUrl: string
  sourceUrl: string
  byteLength: number
  originalMimeType: string
  originalExtension: string
  outputFormat: OutputFormat
  downloadedAt: number
}

export type AppSettings = {
  outputFormat: OutputFormat
  language: AppLanguage
  theme: AppTheme
}

const RECORDS_KEY = "chatgpt_audio_downloader_records"
export const SETTINGS_KEY = "chatgpt_audio_downloader_settings"
const DEFAULT_SETTINGS: AppSettings = {
  outputFormat: "mp3",
  language: "system",
  theme: "system"
}
const MAX_RECORDS = 100

function getChromeStorage() {
  return chrome.storage.local
}

export function getFormatExtension(format: OutputFormat): string {
  if (format === "aac") return "aac"
  if (format === "opus") return "opus"
  return "mp3"
}

export function getFormatMimeType(format: OutputFormat): string {
  if (format === "aac") return "audio/aac"
  if (format === "opus") return "audio/ogg; codecs=opus"
  return "audio/mpeg"
}

export async function getSettings(): Promise<AppSettings> {
  const result = await getChromeStorage().get(SETTINGS_KEY)
  return {
    ...DEFAULT_SETTINGS,
    ...(result[SETTINGS_KEY] || {})
  }
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
  const next = {
    ...(await getSettings()),
    ...settings
  }
  await getChromeStorage().set({ [SETTINGS_KEY]: next })
  return next
}

export async function getDownloadRecords(): Promise<AudioDownloadRecord[]> {
  const result = await getChromeStorage().get(RECORDS_KEY)
  return Array.isArray(result[RECORDS_KEY]) ? result[RECORDS_KEY] : []
}

export async function addDownloadRecord(record: AudioDownloadRecord): Promise<void> {
  const records = await getDownloadRecords()
  const next = [record, ...records.filter((item) => item.id !== record.id)].slice(0, MAX_RECORDS)
  await getChromeStorage().set({ [RECORDS_KEY]: next })
}

export async function clearDownloadRecords(): Promise<void> {
  await getChromeStorage().set({ [RECORDS_KEY]: [] })
}
