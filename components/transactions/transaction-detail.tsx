"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { X, Download, Receipt, ShoppingCart } from "lucide-react" // TAMBAHIN INI!!!

interface TransactionDetailProps {
  transaction: any
  onClose: () => void
  onDownload?: (transaction: any) => void
}

export function TransactionDetail({ transaction, onClose, onDownload }: TransactionDetailProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    })
  }

  const getPaymentBadge = (method: string) => {
    const badges: Record<string, { label: string; color: string }> = {
      tunai: { label: "TUNAI", color: "bg-green-500/20 text-green-400" },
      transfer: { label: "TRANSFER", color: "bg-blue-500/20 text-blue-400" },
      "e-wallet": { label: "E-WALLET", color: "bg-purple-500/20 text-purple-400" },
      qris: { label: "QRIS", color: "bg-pink-500/20 text-pink-400" }
    }
    const badge = badges[method] || { label: method.toUpperCase(), color: "bg-slate-500/20 text-slate-400" }
    return <span className={`px-3 py-1 rounded-full text-xs font-bold ${badge.color}`}>{badge.label}</span>
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-gradient-to-br from-slate-900 to-slate-800 border-2 border-slate-700 shadow-2xl">
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <Receipt className="w-8 h-8 text-blue-400" />
            <div>
              <CardTitle className="text-2xl text-white">Detail Transaksi</CardTitle>
              <p className="text-sm text-slate-400">ID #{transaction.transaksi_id.toString().padStart(4, "0")}</p>
            </div>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose} className="text-slate-400 hover:text-white hover:bg-slate-700">
            <X className="w-6 h-6" />
          </Button>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* Info Utama */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-3">
              <div>
                <p className="text-slate-400">Tanggal & Waktu</p>
                <p className="text-white font-medium">{formatDate(transaction.tanggal_waktu)}</p>
              </div>
              <div>
                <p className="text-slate-400">Kasir</p>
                <p className="text-white font-medium">{transaction.user?.username || "Unknown"}</p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-slate-400">Metode Pembayaran</p>
                <div className="mt-1">{getPaymentBadge(transaction.metode_pembayaran)}</div>
              </div>
            </div>
          </div>

          {/* Daftar Item */}
          <div className="bg-slate-700/50 rounded-xl p-5 border border-slate-600">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Item Dibeli ({transaction.detailtransaksi?.length || 0})
            </h3>
            <div className="space-y-3">
              {transaction.detailtransaksi?.map((detail: any, i: number) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-slate-600 last:border-0">
                  <div>
                    <p className="text-white font-medium">{detail.produk?.nama_produk || "Produk Tidak Ditemukan"} <span className="text-slate-400">x{detail.qty}</span></p>
                  </div>
                  <p className="text-lg font-bold text-green-400">
                    Rp {Number(detail.subtotal).toLocaleString("id-ID")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="rounded-2xl p-4 bg-slate-700/60">
            <div className="flex items-center justify-between bg-slate-600/40 rounded-lg px-4 py-3">
              <span className="text-base font-semibold text-slate-200">Total:</span>
              <span className="text-2xl font-extrabold text-blue-400">Rp {Number(transaction.total_harga).toLocaleString("id-ID")}</span>
            </div>
          </div>

          {/* Tombol Download */}
          <div className="flex justify-center pt-4">
            {onDownload ? (
              <Button 
                onClick={() => onDownload(transaction)} 
                size="lg" 
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-xl px-12 py-6 shadow-lg"
              >
                <Download className="w-6 h-6 mr-3" />
                Download Struk PDF
              </Button>
            ) : (
              <Button 
                onClick={onClose}
                size="lg"
                className="bg-slate-700 hover:bg-slate-600 text-xl px-12 py-6"
              >
                Tutup
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}