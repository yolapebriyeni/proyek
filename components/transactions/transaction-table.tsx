"use client"

import { useState } from "react"
import { Download, Eye, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface TransactionTableProps {
  transactions: any[]
  onView: (transaction: any) => void
  onDownload?: (transaction: any) => void
}

export function TransactionTable({ transactions, onView, onDownload }: TransactionTableProps) {
  // Pagination State - Batas 10 data
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Hitung data yang tampil
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = transactions.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(transactions.length / itemsPerPage)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    })
  }

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      tunai: "Tunai",
      transfer: "Transfer Bank",
      qris: "QRIS"
    }
    return labels[method] || method.toUpperCase()
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500 bg-slate-800 rounded-lg border border-slate-700 font-sans">
        <p className="text-xl">Belum ada transaksi hari ini</p>
        <p className="text-sm mt-2">Mulai jualan yuk!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 font-sans">
      <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-700 border-b border-slate-600">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-200 uppercase tracking-wider">No</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-200 uppercase tracking-wider">Tanggal & Waktu</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-200 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-200 uppercase tracking-wider">Metode</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-slate-200 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {currentItems.map((t, index) => (
                <tr key={t.transaksi_id} className="hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-400">
                    {indexOfFirstItem + index + 1}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">
                    {formatDate(t.tanggal_waktu)}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-200">
                    Rp {Number(t.total_harga).toLocaleString("id-ID")}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded bg-slate-900/50 text-slate-300 text-[10px] font-medium border border-slate-700 uppercase">
                      {getPaymentMethodLabel(t.metode_pembayaran)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onView(t)}
                        className="bg-slate-700 border-slate-600 hover:bg-slate-600 text-slate-200 h-8 w-8 p-0"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {onDownload && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onDownload(t)}
                          className="bg-slate-700 border-slate-600 hover:bg-slate-600 text-slate-200 h-8 w-8 p-0"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Controls */}
      {transactions.length > itemsPerPage && (
        <div className="flex items-center justify-between px-2">
          <p className="text-sm text-slate-400">
            Menampilkan <span className="text-white">{indexOfFirstItem + 1}</span> - <span className="text-white">{Math.min(indexOfLastItem, transactions.length)}</span> dari <span className="text-white">{transactions.length}</span> transaksi
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="bg-slate-800 border-slate-700 text-slate-300 disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Sebelumnya
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="bg-slate-800 border-slate-700 text-slate-300 disabled:opacity-30"
            >
              Selanjutnya <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}