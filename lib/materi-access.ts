import { prisma } from './prisma'

/**
 * Akses modul belajar: hanya pelanggan berbayar yang masih aktif.
 *
 * Aturannya sengaja tidak memakai sisa kuota attempt: pelanggan yang kuota
 * ujiannya sudah habis tetap bisa membaca modul selama masa aktifnya belum
 * berakhir. Order PENDING tidak memberi akses karena entitlement baru dibuat
 * setelah pembayaran tervalidasi (lihat activateOrder).
 */
export async function punyaAksesMateri(userId: string): Promise<boolean> {
  const aktif = await prisma.entitlement.count({
    where: {
      user_id: userId,
      status: 'ACTIVE',
      expires_at: { gt: new Date() },
    },
  })
  return aktif > 0
}

/** Identitas untuk tanda air (watermark) pada halaman modul. */
export async function identitasPembaca(
  userId: string
): Promise<{ email: string; nama: string | null } | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true },
  })
  if (!user) return null
  return { email: user.email, nama: user.name }
}
