import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import zlib from 'node:zlib'
import { adFilms, awards, films, site, works } from '../src/data.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const publicDir = path.join(rootDir, 'public')
const imagesDir = path.join(publicDir, 'images')
const outPdf = path.join(publicDir, 'Akash-Nalawade-Media-Kit.pdf')
const tmpDir = path.join(rootDir, '.tmp-media-kit')

fs.mkdirSync(tmpDir, { recursive: true })

// Helper: escape PDF literal string
function pdfStr(str) {
  return String(str)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u00B7]/g, '·')
    .replace(/[^\x20-\xFF]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
}

function hexToRgb01(hex) {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255
  return `${r.toFixed(4)} ${g.toFixed(4)} ${b.toFixed(4)}`
}

// Wrap ASCII/WinAnsi text using accurate approximate font width metrics
function wrapText(text, maxWidthPt, fontSize, font = 'Times') {
  const words = text.split(/\s+/)
  const avgFactor = font === 'Helv' ? 0.50 : 0.455
  const lines = []
  let cur = ''
  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w
    if (candidate.length * fontSize * avgFactor <= maxWidthPt) {
      cur = candidate
    } else {
      if (cur) lines.push(cur)
      cur = w
    }
  }
  if (cur) lines.push(cur)
  return lines
}

// Build assets via single PowerShell .NET System.Drawing pass (high-DPI Devanagari + aspect-cropped JPEGs)
function prepareRasterAssets() {
  const manifest = {
    crops: [
      { key: 'hero', src: path.join(imagesDir, 'akash-hero.jpg'), w: 720, h: 900, focusX: 0.5, focusY: 0.24 },
      { key: 'studio', src: path.join(imagesDir, 'akash-studio.jpg'), w: 480, h: 600, focusX: 0.5, focusY: 0.16 },
      { key: 'vintage', src: path.join(imagesDir, 'akash-vintage.jpg'), w: 480, h: 600, focusX: 0.45, focusY: 0.20 },
      { key: 'beach', src: path.join(imagesDir, 'akash-beach.jpg'), w: 480, h: 600, focusX: 0.5, focusY: 0.18 },
      { key: 'car', src: path.join(imagesDir, 'akash-car.jpg'), w: 480, h: 600, focusX: 0.64, focusY: 0.28 },
      { key: 'sadhi', src: path.join(imagesDir, 'work-sadhi-manasa.jpg'), w: 380, h: 270, focusX: 0.5, focusY: 0.20 },
      { key: 'sahkutumb', src: path.join(imagesDir, 'work-sahkutumb.jpg'), w: 380, h: 270, focusX: 0.5, focusY: 0.18 },
      { key: 'rivanawayali', src: path.join(imagesDir, 'work-rivanawayali.jpg'), w: 480, h: 270, focusX: 0.5, focusY: 0.5 },
      { key: 'temple', src: path.join(imagesDir, 'akash-temple.jpg'), w: 380, h: 270, focusX: 0.5, focusY: 0.22 },
    ],
    labels: [
      { key: 'mr_name_header', text: site.nameMr, font: 'Nirmala UI', size: 32, bold: false, bg: '#16100C', fg: '#E4C97A' },
      { key: 'mr_mata', text: awards[0].categoryMr, font: 'Nirmala UI', size: 14, bold: false, bg: '#16100C', fg: '#E4C97A' },
      { key: 'mr_star', text: awards[1].categoryMr, font: 'Nirmala UI', size: 14, bold: false, bg: '#16100C', fg: '#E4C97A' },
      { key: 'mr_sadhi', text: works[1].titleMr, font: 'Nirmala UI', size: 18, bold: false, bg: '#F3ECE0', fg: '#7A2433' },
      { key: 'mr_sahkutumb', text: works[0].titleMr, font: 'Nirmala UI', size: 18, bold: false, bg: '#F3ECE0', fg: '#7A2433' },
      { key: 'mr_rivanawayali', text: films[0].titleMr, font: 'Nirmala UI', size: 18, bold: false, bg: '#F3ECE0', fg: '#7A2433' },
      { key: 'mr_theatre', text: 'नाट्य व जाहिराती', font: 'Nirmala UI', size: 18, bold: false, bg: '#F3ECE0', fg: '#7A2433' },
    ],
  }

  const manifestPath = path.join(tmpDir, 'manifest.json')
  const metaOutPath = path.join(tmpDir, 'meta.json')
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8')

  const psScript = `
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$manifest = Get-Content -Raw -Encoding UTF8 '${manifestPath.replace(/'/g, "''")}' | ConvertFrom-Json
$outDir = '${tmpDir.replace(/'/g, "''")}'
$result = @{ crops = @{}; labels = @{} }

function Save-Jpeg($img, $path, $quality) {
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
  $encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$quality)
  $img.Save($path, $codec, $encParams)
  $encParams.Dispose()
}

foreach ($c in $manifest.crops) {
  $srcImg = [System.Drawing.Image]::FromFile($c.src)
  $targetRatio = $c.w / [double]$c.h
  $srcRatio = $srcImg.Width / [double]$srcImg.Height
  if ($srcRatio -gt $targetRatio) {
    $cropH = $srcImg.Height
    $cropW = [int][Math]::Round($cropH * $targetRatio)
  } else {
    $cropW = $srcImg.Width
    $cropH = [int][Math]::Round($cropW / $targetRatio)
  }
  $maxX = [Math]::Max(0, $srcImg.Width - $cropW)
  $maxY = [Math]::Max(0, $srcImg.Height - $cropH)
  $cropX = [int][Math]::Round($maxX * [double]$c.focusX)
  $cropY = [int][Math]::Round($maxY * [double]$c.focusY)
  $bmp = New-Object System.Drawing.Bitmap($c.w, $c.h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $destRect = New-Object System.Drawing.Rectangle(0, 0, $c.w, $c.h)
  $srcRect = New-Object System.Drawing.Rectangle($cropX, $cropY, $cropW, $cropH)
  $g.DrawImage($srcImg, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
  $outFile = Join-Path $outDir "$($c.key).jpg"
  Save-Jpeg $bmp $outFile 90
  $g.Dispose()
  $bmp.Dispose()
  $srcImg.Dispose()
  $result.crops[$c.key] = @{ path = $outFile; w = $c.w; h = $c.h }
}

foreach ($l in $manifest.labels) {
  $bg = [System.Drawing.ColorTranslator]::FromHtml($l.bg)
  $fg = [System.Drawing.ColorTranslator]::FromHtml($l.fg)
  $style = if ($l.bold) { [System.Drawing.FontStyle]::Bold } else { [System.Drawing.FontStyle]::Regular }
  $font = New-Object System.Drawing.Font($l.font, [float]$l.size, $style, [System.Drawing.GraphicsUnit]::Point)
  $tmpBmp = New-Object System.Drawing.Bitmap(10, 10)
  $tmpG = [System.Drawing.Graphics]::FromImage($tmpBmp)
  $tmpG.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $sf = [System.Drawing.StringFormat]::GenericTypographic
  $measured = $tmpG.MeasureString($l.text, $font, 4000, $sf)
  $w = [Math]::Max(8, [int][Math]::Ceiling($measured.Width) + 8)
  $h = [Math]::Max(8, [int][Math]::Ceiling($measured.Height) + 6)
  $tmpG.Dispose()
  $tmpBmp.Dispose()

  $bmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear($bg)
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $brush = New-Object System.Drawing.SolidBrush($fg)
  $g.DrawString($l.text, $font, $brush, 4.0, 2.0, $sf)
  $brush.Dispose()
  $g.Dispose()
  $font.Dispose()

  $raw = New-Object byte[] ($w * $h * 3)
  $idx = 0
  for ($y = 0; $y -lt $h; $y++) {
    for ($x = 0; $x -lt $w; $x++) {
      $px = $bmp.GetPixel($x, $y)
      $raw[$idx++] = $px.R
      $raw[$idx++] = $px.G
      $raw[$idx++] = $px.B
    }
  }
  $bmp.Dispose()
  $outRaw = Join-Path $outDir "$($l.key).rgb"
  [System.IO.File]::WriteAllBytes($outRaw, $raw)
  $result.labels[$l.key] = @{ path = $outRaw; w = $w; h = $h }
}

$result | ConvertTo-Json -Depth 5 | Set-Content -Encoding UTF8 '${metaOutPath.replace(/'/g, "''")}'
`
  const psPath = path.join(tmpDir, 'prep.ps1')
  fs.writeFileSync(psPath, '\uFEFF' + psScript, 'utf-8')
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psPath], { stdio: 'inherit' })
  return JSON.parse(fs.readFileSync(metaOutPath, 'utf-8').replace(/^\uFEFF/, ''))
}

// Draw delicate golden laurel wreath vector in PDF coordinates centered at (cx, cy) with radius r
function laurelVector(cx, cy, r) {
  const ops = []
  ops.push('q')
  ops.push(`${hexToRgb01('#E4C97A')} RG ${hexToRgb01('#C4A35A')} rg 0.9 w`)
  // Left & right stems
  for (const dir of [-1, 1]) {
    // 7 pairs of stylized leaves along arc from -65 deg to +65 deg
    for (let i = 0; i < 7; i++) {
      const deg = -62 + i * 21
      const rad = (deg * Math.PI) / 180
      const bx = cx + dir * Math.cos(rad) * r
      const by = cy + Math.sin(rad) * r
      const ang = rad + dir * 0.42
      const lx = bx + dir * Math.cos(ang) * (r * 0.28)
      const ly = by + Math.sin(ang) * (r * 0.28)
      const mx = (bx + lx) / 2
      const my = (by + ly) / 2
      const nx = -(ly - by) * 0.35
      const ny = (lx - bx) * 0.35
      ops.push(
        `${bx.toFixed(2)} ${by.toFixed(2)} m ` +
          `${(mx + nx).toFixed(2)} ${(my + ny).toFixed(2)} ` +
          `${(mx + nx).toFixed(2)} ${(my + ny).toFixed(2)} ` +
          `${lx.toFixed(2)} ${ly.toFixed(2)} c ` +
          `${(mx - nx).toFixed(2)} ${(my - ny).toFixed(2)} ` +
          `${(mx - nx).toFixed(2)} ${(my - ny).toFixed(2)} ` +
          `${bx.toFixed(2)} ${by.toFixed(2)} c f`
      )
    }
    // Stem arc stroke
    const pts = []
    for (let s = 0; s <= 12; s++) {
      const deg = -72 + s * 12
      const rad = (deg * Math.PI) / 180
      pts.push([cx + dir * Math.cos(rad) * r, cy + Math.sin(rad) * r])
    }
    ops.push(`${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)} m`)
    for (let k = 1; k < pts.length; k++) {
      ops.push(`${pts[k][0].toFixed(2)} ${pts[k][1].toFixed(2)} l`)
    }
    ops.push('S')
  }
  ops.push('Q')
  return ops.join('\n')
}

function buildPdf(assets) {
  const W = 595.28
  const H = 841.89

  const objects = []
  const addObj = (body, streamBuf = null) => {
    const id = objects.length + 1
    objects.push({ id, body, streamBuf })
    return id
  }

  // Standard PDF fonts (Type1 WinAnsi)
  const fHelv = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  const fHelvB = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
  const fTimes = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>')
  const fTimesB = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>')
  const fTimesI = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>')

  const xObjIds = {}
  for (const [key, info] of Object.entries(assets.crops)) {
    const jpgBuf = fs.readFileSync(info.path)
    const id = addObj(
      `<< /Type /XObject /Subtype /Image /Width ${info.w} /Height ${info.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpgBuf.length} >>`,
      jpgBuf
    )
    xObjIds[`img_${key}`] = { id, w: info.w, h: info.h }
  }

  for (const [key, info] of Object.entries(assets.labels)) {
    const rawBuf = fs.readFileSync(info.path)
    const deflated = zlib.deflateSync(rawBuf, { level: 9 })
    const id = addObj(
      `<< /Type /XObject /Subtype /Image /Width ${info.w} /Height ${info.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${deflated.length} >>`,
      deflated
    )
    xObjIds[key] = { id, w: info.w, h: info.h }
  }

  // Helper drawing ops builder per page
  const makePageOps = () => {
    const ops = []
    const annots = []
    const rect = (x, y, w, h, fillHex, strokeHex = null, lineW = 0.75) => {
      ops.push('q')
      if (fillHex) ops.push(`${hexToRgb01(fillHex)} rg`)
      if (strokeHex) ops.push(`${hexToRgb01(strokeHex)} RG ${lineW} w`)
      ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${fillHex && strokeHex ? 'B' : fillHex ? 'f' : 'S'}`)
      ops.push('Q')
    }
    const line = (x1, y1, x2, y2, hex, lineW = 0.75) => {
      ops.push(`q ${hexToRgb01(hex)} RG ${lineW} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q`)
    }
    const text = (str, x, y, fontRef, size, hex, charSpace = 0) => {
      ops.push(`BT /${fontRef} ${size} Tf ${charSpace} Tc ${hexToRgb01(hex)} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${pdfStr(str)}) Tj ET`)
    }
    const image = (name, x, y, w, h) => {
      ops.push(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /${name} Do Q`)
    }
    const labelScaled = (key, x, y, targetH) => {
      const meta = xObjIds[key]
      const w = (meta.w / meta.h) * targetH
      image(key, x, y, w, targetH)
      return w
    }
    const link = (x, y, w, h, uri) => {
      annots.push({ x, y, w, h, uri })
    }
    return { ops, annots, rect, line, text, image, labelScaled, link }
  }

  // =========================================================================
  // PAGE 1: PROFILE, BIOGRAPHY, AWARDS & CONTACT
  // =========================================================================
  const p1 = makePageOps()
  // Paper background
  p1.rect(0, 0, W, H, '#FAF6EE')

  // Top dark masthead
  p1.rect(0, H - 102, W, 102, '#16100C')
  p1.line(0, H - 102, W, H - 102, '#C4A35A', 1.8)
  p1.text('OFFICIAL PR & CASTING PROFILE  ·  AKASHNALAWADE.COM', 36, H - 26, 'F2', 7.5, '#C4A35A', 1.4)
  p1.labelScaled('mr_name_header', 34, H - 62, 24)
  p1.text('AKASH NALAWADE', 36, H - 86, 'F4', 21, '#F4EADC', 0.8)

  p1.text('Marathi Television, Film & Commercial Actor', 350, H - 48, 'F5', 11, '#E8DCC8')
  p1.text('Born 8 Sep 1991  ·  Height 5\'9"  ·  Mumbai & Pune', 348, H - 66, 'F1', 8.3, '#B5A594')
  p1.text('Lalit Kala Kendra (SPPU)  ·  Marathi · Hindi · English', 348, H - 82, 'F1', 8.3, '#C4A35A')

  // Upper Two Columns
  // Left Portrait (x=36..234, w=198, h=248 -> top y=714, bottom y=466)
  p1.rect(36, 466, 198, 248, '#1A120E', '#C4A35A', 1.0)
  p1.image('img_hero', 37, 467, 196, 246)
  p1.rect(36, 444, 198, 22, '#16100C', '#C4A35A', 0.75)
  p1.text('PRIMARY HEADSHOT  ·  STAR PRAVAH / FILM', 46, 452, 'F2', 6.8, '#E4C97A', 0.8)

  // Right Column: Quick Facts + Biography + Quote
  const rx = 254
  const rw = 305
  p1.text('ACTOR DOSSIER & TRAINING', rx, 704, 'F2', 7.8, '#7A2433', 1.5)
  p1.text('From Pune Theatre to Lead Television', rx, 684, 'F4', 16.5, '#16100C')
  p1.line(rx, 676, rx + rw, 676, '#C4A35A', 0.6)

  // Quick facts grid (3x2 boxes)
  const factItems = [
    ['FULL NAME', 'Akash Shankar Nalawade'],
    ['BORN / HEIGHT', '8 Sep 1991  ·  5\'9" (175 cm)'],
    ['BASE', 'Mumbai & Pune'],
    ['LANGUAGES', 'Marathi, Hindi, English'],
    ['TRAINING', 'Lalit Kala Kendra, SPPU'],
    ['CRAFT', 'Actor · Writer · Lyricist · Director'],
  ]
  factItems.forEach((item, idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const fx = rx + col * 155
    const fy = 643 - row * 28
    p1.rect(fx, fy, 149, 25, '#F2EADF', '#D9C7A3', 0.6)
    p1.text(item[0], fx + 7, fy + 15.5, 'F2', 5.9, '#7A2433', 0.9)
    p1.text(item[1], fx + 7, fy + 5, 'F4', 8.4, '#16100C')
  })

  // Bio paragraphs
  const bio1 =
    'Raised in Pune outside the film industry, Akash Shankar Nalawade earned a commerce degree at Kaveri College before formal Natyashastra theatre training at Lalit Kala Kendra, Savitribai Phule Pune University.'
  const bio2 =
    'Following stage plays, early TV, and commercials, he broke through as Pashya in Sahkutumb Sahaparivar (1,000 eps), featured in Rivanawayali (2022), and headlined Sadhi Manasa (693 eps) as Satya.'

  let bioY = 569
  for (const para of [bio1, bio2]) {
    const lines = wrapText(para, rw, 9.1, 'Times')
    for (const ln of lines) {
      p1.text(ln, rx, bioY, 'F3', 9.1, '#2A2018')
      bioY -= 11.4
    }
    bioY -= 4
  }

  // Quote callout
  p1.rect(rx, 444, rw, 36, '#F4EDE1', '#DFCFAF', 0.5)
  p1.rect(rx, 444, 3, 36, '#7A2433')
  p1.text('"Pashya received a lot of love. That role took me into people\'s', rx + 11, 466, 'F5', 9.1, '#16100C')
  p1.text('homes. I hope Satya finds the same love."  —  Akash Nalawade', rx + 11, 453, 'F5', 9.1, '#7A2433')

  // Section: Awards & Laurels (y: 266..420)
  p1.text('HONOURS & RECOGNITION', 36, 412, 'F2', 7.8, '#7A2433', 1.5)
  p1.text('Verified Television Awards', 36, 392, 'F4', 15.5, '#16100C')
  p1.line(36, 385, W - 36, 385, '#C4A35A', 0.6)

  // Two Award Cards with vector golden laurel wreaths
  const awardCards = [
    {
      x: 36,
      mrKey: 'mr_mata',
      title: 'MATA SANMAN 2022',
      cat: 'Best Supporting Actor',
      meta: 'Sahkutumb Sahaparivar (Pashya)',
      venue: 'Kalidas Auditorium, Mumbai',
      uri: awards[0].href,
    },
    {
      x: 306,
      mrKey: 'mr_star',
      title: 'STAR PRAVAH PARIVAR PURASKAR',
      cat: 'Best Siblings (2022)',
      meta: 'Sahkutumb Sahaparivar (More Brothers)',
      venue: 'Star Pravah Annual Awards',
      uri: awards[1].href,
    },
  ]

  for (const ac of awardCards) {
    const cw = 253
    const ch = 104
    const cy = 272
    p1.rect(ac.x, cy, cw, ch, '#16100C', '#C4A35A', 1.0)
    // Laurel icon on left
    const lcx = ac.x + 38
    const lcy = cy + 52
    p1.ops.push(laurelVector(lcx, lcy, 22))
    p1.text('2022', lcx - 11, lcy - 3.5, 'F2', 8.5, '#F4EADC', 0.5)

    // Details on right
    const tx = ac.x + 76
    p1.text(ac.title, tx, cy + 82, 'F2', 7.2, '#C4A35A', 0.9)
    p1.text(ac.cat, tx, cy + 63, 'F4', 13, '#F4EADC')
    p1.labelScaled(ac.mrKey, tx - 1, cy + 43, 13.5)
    p1.text(ac.meta, tx, cy + 27, 'F1', 8.0, '#E8DCC8')
    p1.text(ac.venue, tx, cy + 13, 'F1', 7.5, '#B5A594')
    p1.link(ac.x, cy, cw, ch, ac.uri)
  }

  // Career Metrics Strip (4-up)
  p1.text('CAREER SNAPSHOT', 36, 246, 'F2', 7.8, '#7A2433', 1.5)
  const metrics = [
    ['1,000 EPISODES', 'Sahkutumb Sahaparivar', '2020-23 · Pashya'],
    ['693 EPISODES', 'Sadhi Manasa (Lead)', '2024-26 · Satya'],
    ['FEATURE FILM', 'Rivanawayali (UA)', '2022 · Rajesh Deshpande'],
    ['4 AD CAMPAIGNS', 'TVC & Web Films', 'Election Comm. · Loksatta +'],
  ]
  metrics.forEach((m, i) => {
    const mx = 36 + i * 133.5
    p1.rect(mx, 174, 125.5, 62, '#F2EADF', '#D9C7A3', 0.7)
    p1.text(m[0], mx + 8, 218, 'F2', 7.4, '#7A2433', 0.8)
    p1.text(m[1], mx + 8, 200, 'F4', 9.8, '#16100C')
    p1.text(m[2], mx + 8, 185, 'F1', 7.0, '#5A4B3D')
  })

  // Official Contact Box (y: 52..154)
  p1.rect(36, 52, W - 72, 102, '#F3EAE8', '#7A2433', 0.8)
  p1.rect(36, 52, 4, 102, '#7A2433')
  p1.text('OFFICIAL APPEARANCES, CASTING & PRESS ENQUIRIES', 52, 134, 'F2', 8.0, '#7A2433', 1.3)
  p1.text('Direct Management & Representation Channels', 52, 114, 'F4', 14.5, '#16100C')

  p1.text('Events & Press Email:', 52, 92, 'F2', 8.5, '#2A2018')
  p1.text(site.email, 160, 92, 'F2', 8.8, '#7A2433')
  p1.link(158, 86, 210, 15, site.emailHref)

  p1.text('Official Website:', 52, 74, 'F2', 8.5, '#2A2018')
  p1.text('https://akashnalawade.com', 160, 74, 'F1', 8.5, '#2A2018')
  p1.link(158, 68, 150, 15, site.url)

  p1.text('Verified Profiles:', 352, 92, 'F2', 8.5, '#2A2018')
  p1.text('Instagram: @akash_nalawade_official', 352, 76, 'F1', 8.2, '#7A2433')
  p1.link(350, 71, 185, 14, site.instagram)
  p1.text('IMDb: nm9813534   ·   Facebook Official', 352, 61, 'F1', 8.2, '#7A2433')
  p1.link(350, 56, 95, 14, site.imdb)
  p1.link(452, 56, 95, 14, site.facebook)

  // Page 1 Footer
  p1.line(36, 36, W - 36, 36, '#D9C7A3', 0.5)
  p1.text('Akash Nalawade  ·  Official PR & Casting Media Kit', 36, 22, 'F1', 7.5, '#6B5C4E')
  p1.text('Page 1 of 2', W - 76, 22, 'F2', 7.5, '#7A2433')

  // =========================================================================
  // PAGE 2: FILMOGRAPHY & APPROVED CASTING LOOKS
  // =========================================================================
  const p2 = makePageOps()
  p2.rect(0, 0, W, H, '#FAF6EE')

  // Compact Header
  p2.rect(0, H - 56, W, 56, '#16100C')
  p2.line(0, H - 56, W, H - 56, '#C4A35A', 1.6)
  p2.text('AKASH NALAWADE  ·  FILMOGRAPHY & APPROVED CASTING LOOKS', 36, H - 34, 'F2', 9.0, '#F4EADC', 1.4)
  p2.text('PAGE 2 OF 2', W - 92, H - 34, 'F2', 8.0, '#C4A35A', 1.0)

  // Section 1: Filmography
  p2.text('SELECTED TELEVISION, FILM & STAGE CREDITS', 36, H - 82, 'F2', 7.8, '#7A2433', 1.5)
  p2.text('Complete Screen & Stage Filmography', 36, H - 102, 'F4', 16, '#16100C')
  p2.line(36, H - 109, W - 36, H - 109, '#C4A35A', 0.6)

  const creditRows = [
    {
      img: 'img_sadhi',
      mrKey: 'mr_sadhi',
      kicker: 'STAR PRAVAH DAILY  ·  2024 - 2026  ·  693 EPISODES',
      title: 'Sadhi Manasa  —  Role: Satya (First Lead)',
      desc: 'Romantic family drama set in Sangli (Frames Production). Played Satya opposite Shivani Baokar, marking his transition from supporting breakout to daily serial hero.',
      meta: 'Banner: Frames Production  ·  Co-stars: Shivani Baokar, Supriya Pathare, Pandharinath Kamble',
    },
    {
      img: 'img_rivanawayali',
      wideImg: true,
      mrKey: 'mr_rivanawayali',
      kicker: 'MARATHI FEATURE FILM  ·  8 APRIL 2022  ·  1 HR 58 MINS (UA)',
      title: 'Rivanawayali  —  Rajesh Deshpande',
      desc: 'Theatrical social drama directed by Dr. Dineshkumar Kadam, screenplay by Sanjay Pawar. Featured alongside veteran performers Shashank Shende and Devika Daftardar.',
      meta: 'Banner: Pranali Movies Production  ·  Co-stars: Shashank Shende, Devika Daftardar, Akshaya Gurav',
    },
    {
      img: 'img_sahkutumb',
      mrKey: 'mr_sahkutumb',
      kicker: 'STAR PRAVAH DAILY  ·  2020 - 2023  ·  1,000 EPISODES',
      title: 'Sahkutumb Sahaparivar  —  "Pashya"',
      desc: 'Television debut in the More joint-family drama (Frames Production). Earned MATA Sanman Best Supporting Actor and Star Pravah Parivar Puraskar Best Siblings (2022).',
      meta: 'Banner: Frames Production  ·  Co-stars: Sunil Barve, Nandita Patkar, Komal Kumbhar, Amey Barve',
    },
    {
      img: 'img_temple',
      mrKey: 'mr_theatre',
      kicker: 'STAGE, EARLY TV & INDEPENDENT FILMS  ·  PUNE & MUMBAI',
      title: 'Theatre, Early Serials & FTII / Short Films',
      desc: 'Plays: Goshticha Gosthichi Goshta, The Seagull, A Midsummer Night\'s Dream, Aadikatha, Vedya Kavita. Early TV: Dr. Babasaheb Ambedkar (Star Pravah), Special Police Force (Fakt Marathi).',
      meta: 'Independent & Short Films: Chireband (FTII)  ·  Tears (2018, Amit; IMDb nm9813534)',
    },
  ]

  let cy = H - 196
  for (const cr of creditRows) {
    const rowH = 78
    p2.rect(36, cy, W - 72, rowH, '#F3ECE0', '#DFCFAF', 0.6)
    p2.rect(44, cy + 6, 94, 66, '#1A120E', '#C4A35A', 0.75)
    if (cr.wideImg) {
      p2.image(cr.img, 45, cy + 13, 92, 52)
    } else {
      p2.image(cr.img, 45, cy + 7, 92, 64)
    }

    const tx = 148
    const tw = W - 72 - 120
    p2.text(cr.kicker, tx, cy + 63, 'F2', 6.5, '#7A2433', 0.9)
    p2.text(cr.title, tx, cy + 48, 'F4', 11.4, '#16100C')
    const mrMeta = xObjIds[cr.mrKey]
    const mrH = 11.5
    const mrW = (mrMeta.w / mrMeta.h) * mrH
    p2.image(cr.mrKey, W - 46 - mrW, cy + 46, mrW, mrH)

    const dLines = wrapText(cr.desc, tw, 8.3, 'Times')
    let dy = cy + 35
    for (const dl of dLines.slice(0, 2)) {
      p2.text(dl, tx, dy, 'F3', 8.3, '#2A2018')
      dy -= 10.2
    }
    p2.text(cr.meta, tx, cy + 8, 'F1', 7.1, '#5A4B3D')
    cy -= 86
  }

  // Section 2: Ad Films & Commercials (y: 306..384)
  const adTop = 372
  p2.text('AD FILMS & BRAND COMMERCIALS', 36, adTop, 'F2', 7.6, '#7A2433', 1.4)
  p2.line(36, adTop - 6, W - 36, adTop - 6, '#C4A35A', 0.6)
  adFilms.forEach((ad, idx) => {
    const aw = 123.5
    const ag = 9.7
    const ax = 36 + idx * (aw + ag)
    const ay = 314
    p2.rect(ax, ay, aw, 46, '#F2EADF', '#D9C7A3', 0.6)
    p2.text(ad.format.toUpperCase().replace('TELEVISION COMMERCIAL (TVC)', 'TVC').replace('DIGITAL WEB FILM', 'WEB FILM'), ax + 8, ay + 33, 'F2', 6.3, '#7A2433', 0.8)
    p2.text(ad.brand, ax + 8, ay + 19, 'F4', 10.5, '#16100C')
    p2.text(ad.category, ax + 8, ay + 7, 'F1', 6.8, '#5A4B3D')
  })

  // Section 3: Approved Headshots & Looks (4-up 4:5 grid)
  const galTop = 294
  p2.text('APPROVED HEADSHOTS & CASTING LOOKS', 36, galTop, 'F2', 7.6, '#7A2433', 1.4)
  p2.text('Editorial, Classic & Contemporary Looks', 36, galTop - 17, 'F4', 14.5, '#16100C')
  p2.line(36, galTop - 23, W - 36, galTop - 23, '#C4A35A', 0.6)

  const looks = [
    { img: 'img_studio', title: 'Studio Portrait', sub: 'Formal Red & Black' },
    { img: 'img_vintage', title: 'Classic Editorial', sub: 'Photo: Nilesh Bramhane' },
    { img: 'img_beach', title: 'Contemporary / Travel', sub: 'Outdoor Casual' },
    { img: 'img_car', title: 'Urban Look', sub: 'On Location' },
  ]
  const cardW = 122
  const cardGap = 11.7
  const picH = 126
  const boxY = 114

  looks.forEach((lk, i) => {
    const lx = 36 + i * (cardW + cardGap)
    p2.rect(lx, boxY, cardW, picH + 26, '#16100C', '#C4A35A', 0.8)
    p2.image(lk.img, lx + 1, boxY + 26, cardW - 2, picH - 1)
    p2.text(lk.title, lx + 8, boxY + 15, 'F4', 9.0, '#F4EADC')
    p2.text(lk.sub, lx + 8, boxY + 5, 'F1', 6.8, '#C4A35A')
  })

  p2.text(
    'Note: All portraits approved by Akash Nalawade for press, editorial features, and casting consideration.',
    36,
    98,
    'F5',
    8.2,
    '#5A4B3D'
  )

  // Bottom Contact Banner on Page 2
  p2.rect(36, 46, W - 72, 46, '#16100C', '#C4A35A', 0.8)
  p2.text('FOR CASTING, PUBLIC APPEARANCES & PRESS:', 50, 74, 'F2', 7.5, '#C4A35A', 1.0)
  p2.text(`${site.email}   ·   akashnalawade.com/work/   ·   @akash_nalawade_official`, 50, 58, 'F1', 8.8, '#F4EADC')
  p2.link(48, 52, 165, 16, site.emailHref)
  p2.link(225, 52, 130, 16, `${site.url}/work/`)
  p2.link(370, 52, 145, 16, site.instagram)

  // Page 2 Footer
  p2.line(36, 36, W - 36, 36, '#D9C7A3', 0.5)
  p2.text('© Akash Nalawade  ·  Designed and developed by Etora Web Studio (etora.site)', 36, 22, 'F1', 7.5, '#6B5C4E')
  p2.link(220, 18, 130, 14, 'https://etora.site/')
  p2.text('Page 2 of 2', W - 76, 22, 'F2', 7.5, '#7A2433')

  // Build Page objects + Link annotations
  const buildPageObjects = (p, pagesObjId) => {
    const contentText = p.ops.join('\n')
    const compressed = zlib.deflateSync(Buffer.from(contentText, 'ascii'), { level: 9 })
    const contentId = addObj(`<< /Filter /FlateDecode /Length ${compressed.length} >>`, compressed)

    const annotIds = p.annots.map((a) =>
      addObj(
        `<< /Type /Annot /Subtype /Link /Rect [${a.x.toFixed(2)} ${a.y.toFixed(2)} ${(a.x + a.w).toFixed(2)} ${(a.y + a.h).toFixed(2)}] /Border [0 0 0] /A << /S /URI /URI (${pdfStr(a.uri)}) >> >>`
      )
    )

    const xObjEntries = Object.entries(xObjIds)
      .map(([name, meta]) => `/${name} ${meta.id} 0 R`)
      .join(' ')

    const annotsEntry = annotIds.length ? `/Annots [${annotIds.map((id) => `${id} 0 R`).join(' ')}]` : ''
    return addObj(
      `<< /Type /Page /Parent ${pagesObjId} 0 R /MediaBox [0 0 ${W.toFixed(2)} ${H.toFixed(2)}] /Resources << /Font << /F1 ${fHelv} 0 R /F2 ${fHelvB} 0 R /F3 ${fTimes} 0 R /F4 ${fTimesB} 0 R /F5 ${fTimesI} 0 R >> /XObject << ${xObjEntries} >> >> /Contents ${contentId} 0 R ${annotsEntry} >>`
    )
  }

  // Reserve Pages & Catalog IDs
  const pagesId = objects.length + 1
  objects.push(null)
  const catalogId = objects.length + 1
  objects.push(null)

  const page1Id = buildPageObjects(p1, pagesId)
  const page2Id = buildPageObjects(p2, pagesId)

  objects[pagesId - 1] = {
    id: pagesId,
    body: `<< /Type /Pages /Kids [${page1Id} 0 R ${page2Id} 0 R] /Count 2 >>`,
    streamBuf: null,
  }
  objects[catalogId - 1] = {
    id: catalogId,
    body: `<< /Type /Catalog /Pages ${pagesId} 0 R >>`,
    streamBuf: null,
  }

  const infoId = addObj(
    `<< /Title (${pdfStr('Akash Nalawade — Official PR & Casting Media Kit')}) /Author (${pdfStr('Akash Nalawade / Etora Web Studio')}) /Subject (${pdfStr('Actor Profile, Filmography, Awards & High-Resolution Portraits')}) /Creator (akashnalawade.com) >>`
  )

  // Serialize PDF binary
  const chunks = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'binary')]
  const offsets = [0]
  let cursor = chunks[0].length

  for (const obj of objects) {
    offsets.push(cursor)
    const head = Buffer.from(`${obj.id} 0 obj\n${obj.body}\n`, 'ascii')
    chunks.push(head)
    cursor += head.length
    if (obj.streamBuf) {
      const sStart = Buffer.from('stream\n', 'ascii')
      const sEnd = Buffer.from('\nendstream\n', 'ascii')
      chunks.push(sStart, obj.streamBuf, sEnd)
      cursor += sStart.length + obj.streamBuf.length + sEnd.length
    }
    const tail = Buffer.from('endobj\n', 'ascii')
    chunks.push(tail)
    cursor += tail.length
  }

  const xrefOffset = cursor
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  chunks.push(Buffer.from(xref, 'ascii'))

  fs.writeFileSync(outPdf, Buffer.concat(chunks))
  console.log(`[MediaKit] Wrote ${outPdf} (${(fs.statSync(outPdf).size / 1024).toFixed(1)} KB)`)
}

try {
  const assets = prepareRasterAssets()
  buildPdf(assets)
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true })
}
