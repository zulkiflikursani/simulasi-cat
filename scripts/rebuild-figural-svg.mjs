/**
 * Pembuat bank soal menempatkan 5 panel pada x = 20, 110, 200, 290, dan 200 lagi,
 * sementara viewBox hanya 290x180. Akibatnya panel keempat terpotong dan tanda "?"
 * menimpa panel ketiga.
 *
 * Skrip ini menata ulang gambar soal figural yang sudah ada menjadi 5 panel berjajar
 * (x = 20 + i*90, viewBox 470x110). Isi tiap panel dipertahankan; khusus keluarga
 * "jumlah", titik digambar ulang dengan grid rapat agar tidak meluber keluar kotak.
 *
 * Jalankan: node --env-file=.env scripts/rebuild-figural-svg.mjs
 */
import { PrismaClient } from '@prisma/client'
import fs from 'node:fs'
import path from 'node:path'

const prisma = new PrismaClient()

const PANEL_W = 70
const GAP = 20
const START_X = 20
const START_Y = 20

function dots(count) {
  return Array.from({ length: count }, (_, i) => {
    const cx = 9 + (i % 4) * 14
    const cy = 9 + Math.floor(i / 4) * 14
    return `<circle cx="${cx}" cy="${cy}" r="5" fill="#4338ca"/>`
  }).join('')
}

function extractGroups(svg) {
  const groups = []
  const re = /<g transform="translate\([^)]*\)">([\s\S]*?)<\/g>/g
  let match
  while ((match = re.exec(svg)) !== null) groups.push(match[1])
  return groups
}

function isQuestionMark(inner) {
  return inner.includes('>?<')
}

function buildSvg(innerGroups, family) {
  const panels = innerGroups
    .map((inner, i) => {
      const x = START_X + i * 90
      const body = isQuestionMark(inner)
        ? '<rect x="0" y="0" width="70" height="70" rx="8" fill="none" stroke="#a8a29e" stroke-dasharray="4 3"/>' +
          '<text x="35" y="42" font-size="26" text-anchor="middle" fill="#78716c">?</text>'
        : family === 'jumlah'
          ? '<rect x="0" y="0" width="70" height="70" rx="8" fill="#f5f5f4" stroke="#a8a29e"/>' +
            dots((inner.match(/<circle/g) ?? []).length)
          : inner
      return `<g transform="translate(${x},${START_Y})">${body}</g>`
    })
    .join('')

  const width = START_X + innerGroups.length * 90 - 20
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${START_Y + PANEL_W + 20}" viewBox="0 0 ${width} ${START_Y + PANEL_W + 20}"><rect width="${width}" height="${START_Y + PANEL_W + 20}" fill="#ffffff"/>${panels}</svg>`
}

function detectFamily(texts) {
  if (texts.every((t) => /^\d+$/.test(t))) return 'jumlah'
  if (texts.every((t) => ['kiri', 'kanan', 'tengah', 'atas', 'bawah'].includes(t))) return 'cermin'
  return 'rotasi'
}

async function main() {
  const versions = await prisma.questionVersion.findMany({
    where: { image_url: { not: null } },
    select: { image_url: true, options: { select: { text: true } } },
  })

  let updated = 0
  for (const version of versions) {
    const imagePath = version.image_url
    if (!imagePath || !imagePath.startsWith('assets/figural/')) continue
    const source = path.join(process.cwd(), imagePath)
    if (!fs.existsSync(source)) {
      console.warn(`Lewati, berkas tidak ada: ${imagePath}`)
      continue
    }

    const groups = extractGroups(fs.readFileSync(source, 'utf8'))
    if (groups.length !== 5) {
      console.warn(`Lewati, panel tidak 5: ${imagePath} (${groups.length})`)
      continue
    }

    const family = detectFamily(version.options.map((option) => option.text.trim()))
    const svg = buildSvg(groups, family)
    // imagePath sudah memuat prefiks "assets/".
    for (const full of [path.join(process.cwd(), imagePath), path.join(process.cwd(), 'public', imagePath)]) {
      fs.mkdirSync(path.dirname(full), { recursive: true })
      fs.writeFileSync(full, svg, 'utf8')
    }
    updated++
  }

  console.log(`${updated} dari ${versions.length} gambar soal figural ditata ulang menjadi 5 panel.`)
  await prisma.$disconnect()
}

main().catch(async (error) => {
  console.error(error)
  await prisma.$disconnect()
  process.exit(1)
})
