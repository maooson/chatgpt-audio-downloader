import React, { useEffect, useMemo, useState } from "react"
import {
  Download,
  Globe,
  Headphones,
  Languages,
  Moon,
  Settings,
  Sun,
  Trash2,
  type LucideIcon
} from "lucide-react"

import rewardCodeUrl from "url:./assets/reward-code.jpg"
import "./style.css"
import {
  clearDownloadRecords,
  getDownloadRecords,
  getSettings,
  saveSettings
} from "./lib/storage"
import type {
  AppLanguage,
  AppSettings,
  AppTheme,
  AudioDownloadRecord,
  OutputFormat
} from "./lib/storage"

type Locale = "en" | "zh-Hans"

const defaultSettings: AppSettings = {
  outputFormat: "mp3",
  language: "system",
  theme: "system"
}

const translations = {
  en: {
    appName: "ChatGPT Audio",
    downloads: "Downloads",
    settings: "Settings",
    support: "Support",
    formatTitle: "Output Format",
    mp3: "MP3",
    aac: "AAC",
    opus: "Opus",
    systemTitle: "System",
    theme: "Theme",
    language: "Language",
    themeSystem: "System",
    themeLight: "Light",
    themeDark: "Dark",
    languageSystem: "System",
    english: "English",
    chinese: "Chinese",
    downloadedAudio: "Downloaded Audio",
    noDownloads: "No downloads yet",
    savedInBrowser: "saved in this browser",
    clear: "Clear",
    openConversation: "Open conversation",
    emptyHint: "Click Read aloud in ChatGPT, then use the floating download button.",
    helpTitle: "Help & Support",
    helpOne: "Open a ChatGPT conversation, choose Read aloud on a message, then download after the floating button appears.",
    helpTwo: "If no button appears, replay the read-aloud audio once. Some responses expose audio only after playback starts.",
    supportDev: "Support development",
    supportHint: "Scan the code if this extension helps you.",
    on: "On",
    off: "Off"
  },
  "zh-Hans": {
    appName: "ChatGPT 音频",
    downloads: "下载",
    settings: "设置",
    support: "支持",
    formatTitle: "输出格式",
    mp3: "MP3",
    aac: "AAC",
    opus: "Opus",
    systemTitle: "系统",
    theme: "主题",
    language: "语言",
    themeSystem: "系统",
    themeLight: "浅色",
    themeDark: "深色",
    languageSystem: "系统",
    english: "英文",
    chinese: "中文",
    downloadedAudio: "已下载音频",
    noDownloads: "暂无下载",
    savedInBrowser: "已保存在当前浏览器",
    clear: "清空",
    openConversation: "打开会话",
    emptyHint: "在 ChatGPT 点击朗读后，使用悬浮下载按钮保存音频。",
    helpTitle: "帮助与支持",
    helpOne: "打开 ChatGPT 会话，在消息上选择朗读，悬浮按钮出现后即可下载。",
    helpTwo: "如果按钮没有出现，请重新播放一次朗读音频。有些回复需要开始播放后才暴露音频。",
    supportDev: "支持开发",
    supportHint: "如果这个扩展帮到你，可以扫码赞赏。",
    on: "开",
    off: "关"
  }
} satisfies Record<Locale, Record<string, string>>

function getSystemLocale(): Locale {
  return navigator.language.toLowerCase().startsWith("zh") ? "zh-Hans" : "en"
}

function resolveLocale(language: AppLanguage): Locale {
  return language === "system" ? getSystemLocale() : language
}

function getSystemTheme(): Exclude<AppTheme, "system"> {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function formatDate(timestamp: number, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(timestamp))
}

function displayFilename(filename: string): string {
  return filename.replace(/^chatgpt-read-aloud-/i, "")
}

function App() {
  const [activeView, setActiveView] = useState<"downloads" | "settings">("downloads")
  const [records, setRecords] = useState<AudioDownloadRecord[]>([])
  const [settings, setSettings] = useState<AppSettings>(defaultSettings)
  const [systemTheme, setSystemTheme] = useState<Exclude<AppTheme, "system">>(getSystemTheme)

  const locale = resolveLocale(settings.language)
  const theme = settings.theme === "system" ? systemTheme : settings.theme
  const t = translations[locale]
  const totalSize = useMemo(() => records.reduce((sum, record) => sum + record.byteLength, 0), [records])

  async function refresh() {
    const [nextRecords, nextSettings] = await Promise.all([getDownloadRecords(), getSettings()])
    setRecords(nextRecords)
    setSettings(nextSettings)
  }

  useEffect(() => {
    refresh()
    const listener = () => refresh()
    chrome.storage.local.onChanged.addListener(listener)
    return () => chrome.storage.local.onChanged.removeListener(listener)
  }, [])

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const listener = () => setSystemTheme(media.matches ? "dark" : "light")
    media.addEventListener("change", listener)
    return () => media.removeEventListener("change", listener)
  }, [])

  async function updateSettings(nextSettings: Partial<AppSettings>) {
    setSettings(await saveSettings(nextSettings))
  }

  async function clearHistory() {
    await clearDownloadRecords()
    setRecords([])
  }

  return (
    <main className={`app-shell theme-${theme}`} lang={locale}>
      <section className="sidepanel-card">
        <nav className="view-tabs" aria-label="Side panel views">
          <button className={activeView === "downloads" ? "active" : ""} onClick={() => setActiveView("downloads")}>
            <Download size={16} aria-hidden="true" />
            {t.downloads}
          </button>
          <button className={activeView === "settings" ? "active" : ""} onClick={() => setActiveView("settings")}>
            <Settings size={16} aria-hidden="true" />
            {t.settings}
          </button>
        </nav>

        {activeView === "settings" && (
          <div className="view-stack">
            <section className="settings-section">
              <div className="list-card">
                <div className="system-row">
                  <strong>{t.formatTitle}</strong>
                  <SegmentedControl
                    value={settings.outputFormat}
                    options={[
                      { value: "mp3", label: t.mp3 },
                      { value: "aac", label: t.aac },
                      { value: "opus", label: t.opus }
                    ]}
                    onChange={(outputFormat) => updateSettings({ outputFormat: outputFormat as OutputFormat })}
                  />
                </div>
                <div className="system-row">
                  <strong>{t.theme}</strong>
                  <SegmentedControl
                    value={settings.theme}
                    options={[
                      { value: "system", label: t.themeSystem, icon: Globe },
                      { value: "light", label: t.themeLight, icon: Sun },
                      { value: "dark", label: t.themeDark, icon: Moon }
                    ]}
                    onChange={(themeValue) => updateSettings({ theme: themeValue as AppTheme })}
                  />
                </div>
                <div className="system-row">
                  <strong>{t.language}</strong>
                  <SegmentedControl
                    value={settings.language}
                    options={[
                      { value: "system", label: t.languageSystem, icon: Globe },
                      { value: "en", label: t.english, icon: Languages },
                      { value: "zh-Hans", label: t.chinese, icon: Languages }
                    ]}
                    onChange={(language) => updateSettings({ language: language as AppLanguage })}
                  />
                </div>
              </div>
            </section>

            <section className="settings-section support">
              <h2>{t.helpTitle}</h2>
              <div className="support-card">
                <div className="support-copy">
                  <p>{t.helpOne}</p>
                  <p>{t.helpTwo}</p>
                </div>
                <div className="reward-card">
                  <img src={rewardCodeUrl} alt="Infz reward code" />
                  <strong>{t.supportDev}</strong>
                  <span>{t.supportHint}</span>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeView === "downloads" && (
          <section className="view-stack">
            <div className="section-head">
              <div>
                <h2>{t.downloadedAudio}</h2>
                <p>{records.length ? `${formatBytes(totalSize)} ${t.savedInBrowser}` : t.noDownloads}</p>
              </div>
              {records.length > 0 && (
                <button className="plain-button" onClick={clearHistory}>
                  <Trash2 size={15} aria-hidden="true" />
                  {t.clear}
                </button>
              )}
            </div>

            <div className="record-list">
              {records.map((record) => (
                <article className="record" key={record.id}>
                  <div className="record-top">
                    <strong title={displayFilename(record.filename)}>{displayFilename(record.filename)}</strong>
                    <span>{record.outputFormat.toUpperCase()}</span>
                  </div>
                  <p>{record.title}</p>
                  <div className="record-meta">
                    <span>{formatBytes(record.byteLength)}</span>
                    <span>{formatDate(record.downloadedAt, locale)}</span>
                  </div>
                  <a href={record.pageUrl} target="_blank" rel="noreferrer">{t.openConversation}</a>
                </article>
              ))}

              {!records.length && (
                <div className="empty">
                  <div className="empty-icon"><Headphones size={28} aria-hidden="true" /></div>
                  <p>{t.emptyHint}</p>
                </div>
              )}
            </div>
          </section>
        )}

      </section>
    </main>
  )
}

function SegmentedControl(props: {
  value: string
  options: Array<{ value: string; label: string; icon?: LucideIcon }>
  onChange: (value: string) => void
}) {
  return (
    <div className="segmented-control">
      {props.options.map((option) => {
        const Icon = option.icon
        return (
          <button
            className={props.value === option.value ? "active" : ""}
            key={option.value}
            onClick={() => props.onChange(option.value)}
            type="button">
            {Icon && <Icon size={14} aria-hidden="true" />}
            <span>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export default App
