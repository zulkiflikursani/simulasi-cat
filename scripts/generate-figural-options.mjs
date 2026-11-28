/**
 * Soal figural memakai gambar, tetapi opsinya masih berupa teks posisi/jumlah
 * ("kanan bawah", "tengah", "7"). Skrip ini menggambar satu SVG per opsi agar
 * peserta memilih gambar, bukan deskripsi.
 *
 * Nama berkas diturunkan dari gambar soal: <nama-soal>-<A..E>.svg
 * sehingga aplikasi cukup menebak path tanpa kolom database baru.
 *
 * Jalankan: node --env-file=.env scripts/generate-figural-options.mjs
 */
import { PrismaClient } from '@prisma/client'
import fs from 'node:fs'
import path from 'node:path'

const prisma = new PrismaClient()

const PANEL = '<rect x="0" y="0" width="70" height="70" rx="8" fill="#f5f5f4" stroke="#a8a29e"/>'
const CORNERS = {
  'kiri atas': [18, 18],
  'kanan atas': [52, 18],
  'kiri bawah': [18, 52],
  'kanan bawah': [52, 52],
  'tengah kotak': [35, 35],
}
const SIDES = {
  kiri: [18, 35],
  kanan: [52, 35],
  tengah: [35, 35],
  atas: [35, 18],
  bawah: [35, 52],
}

function svg(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="110" height="110" viewBox="0 0 110 110"><rect width="110" height="110" fill="#ffffff"/><g transform="translate(20,20)">${PANEL}${body}</g></svg>`
}

function detectFamily(texts) {
  if (texts.every((t) => /^\d+$/.test(t.trim()))) return 'jumlah'
  // Opsi "cermin" hanya berisi satu kata arah; opsi "rotasi" memakai dua kata sudut.
  if (texts.every((t) => t in SIDES)) return 'cermin'
  if (texts.some((t) => t in CORNERS)) return 'rotasi'
  return 'cermin'
}

function detectShape(questionSvg) {
  if (questionSvg.includes('<polygon')) return 'segitiga'
  if (questionSvg.includes('width="24" height="24"')) return 'persegi'
  return 'lingkaran'
}

function shapeMarkup(shape, cx, cy) {
  if (shape === 'segitiga') {
    return `<polygon points="${cx},${cy - 15} ${cx - 13},${cy + 13} ${cx + 13},${cy + 13}" fill="#0f766e"/>`
  }
  if (shape === 'persegi') {
    return `<rect x="${cx - 12}" y="${cy - 12}" width="24" height="24" fill="#0f766e"/>`
  }
  return `<circle cx="${cx}" cy="${cy}" r="12" fill="#0f766e"/>`
}

function dotsMarkup(count) {
  // 4 kolom dengan jarak rapat agar 16 titik tetap muat dalam kotak 70x70.
  return Array.from({ length: count }, (_, i) => {
    const cx = 9 + (i % 4) * 14
    const cy = 9 + Math.floor(i / 4) * 14
    return `<circle cx="${cx}" cy="${cy}" r="5" fill="#4338ca"/>`
  }).join('')
}

function optionSvg({ family, shape, text }) {
  if (family === 'rotasi') {
    const [cx, cy] = CORNERS[text] ?? [35, 35]
    return svg(`<circle cx="${cx}" cy="${cy}" r="9" fill="#b45309"/>`)
  }
  if (family === 'cermin') {
    const [cx, cy] = SIDES[text] ?? [35, 35]
    return svg(shapeMarkup(shape, cx, cy))
  }
  return svg(dotsMarkup(Number.parseInt(text, 10) || 0))
}

async function main() {
  const versions = await prisma.questionVersion.findMany({
    where: { image_url: { not: null } },
    select: { image_url: true, options: { orderBy: { label: 'asc' }, select: { label: true, text: true } } },
  })

  const assetsDir = path.join(process.cwd(), 'assets')
  const publicDir = path.join(process.cwd(), 'public')
  let written = 0

  for (const version of versions) {
    const imagePath = version.image_url
    if (!imagePath || !imagePath.startsWith('assets/figural/')) continue
    const sourceFile = path.join(process.cwd(), imagePath)
    if (!fs.existsSync(sourceFile)) {
      console.warn(`Lewati, gambar soal tidak ada: ${imagePath}`)
      continue
    }

    const texts = version.options.map((option) => option.text.trim())
    const family = detectFamily(texts)
    const shape = detectShape(fs.readFileSync(sourceFile, 'utf8'))
    const base = imagePath.replace(/\.svg$/, '')

    for (const option of version.options) {
      const target = `${base}-${option.label}.svg`
      const body = optionSvg({ family, shape, text: option.text.trim() })
      for (const root of [assetsDir, publicDir]) {
        const full = path.join(root, target)
        fs.mkdirSync(path.dirname(full), { recursive: true })
        fs.writeFileSync(full, body, 'utf8')
      }
      written++
    }
  }

  console.log(`${versions.length} soal figural, ${written} berkas opsi ditulis ke assets/ dan public/.`)
  await prisma.$disconnect()
}

main().catch(async (error) => {
  console.error(error)
  await prisma.$disconnect()
  process.exit(1)
})
