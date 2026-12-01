import Link from 'next/link'
import { PaymentSupport } from '@/components/PaymentSupport'
import PaymentStatus from './PaymentStatus'

export const dynamic = 'force-dynamic'

export default async function PembayaranSelesaiPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string; status_code?: string; transaction_status?: string }>
}) {
  const params = await searchParams

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="border-b border-stone-200 bg-white/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center gap-3">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-stone-800 min-w-0">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 via-brand-500 to-sky-800 text-[8px] font-black text-white">
              CAT
            </span>
            <span className="truncate">Pembayaran</span>
          </Link>
          <Link href="/paket" className="btn btn-ghost text-sm shrink-0 whitespace-nowrap">
            ← Paket
          </Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <PaymentStatus
          orderId={params.order_id ?? ''}
          reportedStatus={params.transaction_status ?? ''}
        />
        <PaymentSupport />
      </div>
    </div>
  )
}
