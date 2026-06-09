const fs = require("fs")
const path = require("path")
const sharp = require("sharp")

const root = path.resolve(__dirname, "..")
const iconData = fs.readFileSync(path.join(root, "assets/icon.png")).toString("base64")
const outPath = path.join(root, "assets/screenshots/chatgpt-audio-downloader-1280x800.jpg")

const svg = `
<svg width="1280" height="800" viewBox="0 0 1280 800" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1280" height="800" fill="#F7F9FB"/>
  <circle cx="1098" cy="104" r="220" fill="#EEF3F7"/>
  <circle cx="176" cy="684" r="260" fill="#EEF3F7"/>

  <g transform="translate(96 104)">
    <image href="data:image/png;base64,${iconData}" x="0" y="0" width="96" height="96"/>
    <text x="0" y="154" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="44" font-weight="800" fill="#263247">ChatGPT Audio</text>
    <text x="0" y="202" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="25" font-weight="650" fill="#778196">Download read-aloud audio in one click.</text>

    <g transform="translate(0 270)">
      <rect x="0" y="0" width="356" height="74" rx="22" fill="#FBFCFE" stroke="#DCE7F1" stroke-width="2"/>
      <path d="M51 22v22m0 0 10-10M51 44 41 34M35 52h32" stroke="#6155F5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="88" y="47" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="24" font-weight="800" fill="#263247">One-click download</text>
    </g>

    <g transform="translate(0 368)">
      <rect x="0" y="0" width="356" height="74" rx="22" fill="#FBFCFE" stroke="#DCE7F1" stroke-width="2"/>
      <path d="M50 22v28M34 30v12M66 34v4" stroke="#6155F5" stroke-width="5" stroke-linecap="round"/>
      <text x="88" y="47" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="24" font-weight="800" fill="#263247">Local history</text>
    </g>

    <g transform="translate(0 466)">
      <rect x="0" y="0" width="356" height="74" rx="22" fill="#FBFCFE" stroke="#DCE7F1" stroke-width="2"/>
      <path d="M40 38h32M46 26v24M64 26v24" stroke="#6155F5" stroke-width="4" stroke-linecap="round"/>
      <text x="88" y="47" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="23" font-weight="800" fill="#263247">Format and language</text>
    </g>
  </g>

  <g transform="translate(626 64)">
    <rect x="0" y="0" width="500" height="672" rx="34" fill="#FBFCFE" stroke="#DCE7F1" stroke-width="2"/>
    <rect x="24" y="24" width="452" height="48" rx="14" fill="#EEF3F7" stroke="#E7EDF4"/>
    <rect x="28" y="28" width="222" height="40" rx="11" fill="#FBFCFE"/>
    <path d="M88 40v14m0 0 7-7m-7 7-7-7m-10 11h36" stroke="#263247" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="118" y="56" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="18" font-weight="800" fill="#263247">Downloads</text>
    <circle cx="314" cy="48" r="10" stroke="#778196" stroke-width="3"/>
    <text x="342" y="56" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="18" font-weight="800" fill="#778196">Settings</text>

    <text x="32" y="126" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="28" font-weight="850" fill="#263247">Downloaded Audio</text>
    <text x="32" y="158" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="18" font-weight="650" fill="#778196">3.4 MB saved in this browser</text>

    <g transform="translate(32 192)">
      <rect x="0" y="0" width="436" height="150" rx="22" fill="#FBFCFE" stroke="#DCE7F1" stroke-width="2"/>
      <text x="22" y="39" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="18" font-weight="800" fill="#263247">信息杠杆与人生逆袭</text>
      <text x="22" y="64" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="15" font-weight="700" fill="#263247">2026-06-07_15-31-25.mp3</text>
      <rect x="359" y="20" width="55" height="30" rx="15" fill="#6155F5"/>
      <text x="374" y="41" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="14" font-weight="850" fill="#FFFFFF">MP3</text>
      <text x="22" y="94" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="16" font-weight="650" fill="#778196">3.4 MB</text>
      <text x="338" y="94" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="16" font-weight="650" fill="#778196">Jun 7, 23:34</text>
      <text x="22" y="125" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="17" font-weight="800" fill="#6155F5">Open conversation</text>
    </g>

    <g transform="translate(32 382)">
      <rect x="0" y="0" width="436" height="158" rx="22" fill="#FBFCFE" stroke="#DCE7F1" stroke-width="2"/>
      <g transform="translate(18 18)">
        <text x="0" y="30" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="18" font-weight="800" fill="#263247">Output Format</text>
        <rect x="160" y="0" width="218" height="40" rx="13" fill="#EEF3F7" stroke="#E7EDF4"/>
        <rect x="164" y="4" width="70" height="32" rx="10" fill="#FBFCFE"/>
        <text x="184" y="26" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="14" font-weight="850" fill="#263247">MP3</text>
        <text x="252" y="26" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="14" font-weight="850" fill="#778196">AAC</text>
        <text x="318" y="26" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="14" font-weight="850" fill="#778196">Opus</text>
      </g>
      <line x1="0" y1="78" x2="436" y2="78" stroke="#E7EDF4"/>
      <g transform="translate(18 98)">
        <text x="0" y="30" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="18" font-weight="800" fill="#263247">Language</text>
        <rect x="160" y="0" width="218" height="40" rx="13" fill="#EEF3F7" stroke="#E7EDF4"/>
        <rect x="306" y="4" width="70" height="32" rx="10" fill="#FBFCFE"/>
        <text x="184" y="26" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="14" font-weight="850" fill="#778196">System</text>
        <text x="252" y="26" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="14" font-weight="850" fill="#778196">EN</text>
        <text x="326" y="26" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="14" font-weight="850" fill="#263247">中文</text>
      </g>
    </g>

    <g transform="translate(32 572)">
      <rect x="0" y="0" width="436" height="78" rx="22" fill="#EEF3F7" stroke="#DCE7F1"/>
      <text x="22" y="33" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="18" font-weight="850" fill="#263247">Ready for Chrome side panel</text>
      <text x="22" y="56" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" font-size="15" font-weight="650" fill="#778196">Bilingual UI, local records, compact controls.</text>
    </g>
  </g>
</svg>`

sharp(Buffer.from(svg))
  .jpeg({ quality: 94, chromaSubsampling: "4:4:4" })
  .toFile(outPath)
  .then(() => console.log(outPath))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
