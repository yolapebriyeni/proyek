"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { exportToPDF } from "@/lib/export-utils"
import { Plus } from "lucide-react"
import { TransactionForm } from "./transaction-form"
import { TransactionTable } from "./transaction-table"
import { TransactionDetail } from "./transaction-detail"

export default function TransactionsPage({ userId }: { userId: string }) {
  const [transactions, setTransactions] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null)

  // AMBIL TRANSAKSI DARI API
  const loadTransactions = async () => {
    try {
      const res = await fetch('/api/transaksi')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setTransactions(data)
    } catch (error) {
      alert("Gagal memuat transaksi")
    }
  }

  useEffect(() => {
    loadTransactions()
  }, [])

  const handleSuccess = () => {
    setShowForm(false)
    loadTransactions()
  }

  const handleDownloadReceipt = (transaction: any) => {
    const transDate = new Date(transaction.tanggal_waktu)
    const dateStr = transDate.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    })
    const timeStr = transDate.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    })

    const metodeMap = {
      tunai: "TUNAI",
      transfer: "TRANSFER BANK",
      "e-wallet": "QRIS / E-WALLET"
    }
    const metodeLabel = metodeMap[transaction.metode_pembayaran as keyof typeof metodeMap] || transaction.metode_pembayaran.toUpperCase()

    const items = (transaction.detailtransaksi || [])
      .map((d: any) => ({
        name: d.produk?.nama_produk || "Produk",
        qty: d.qty,
        subtotal: Number(d.subtotal)
      }))

    let itemsHTML = items.map((item: any) => `
      <tr>
        <td style="text-align: left; padding: 4px 0;">${item.name}</td>
        <td style="text-align: right; padding: 4px 0;">${item.qty}x</td>
        <td style="text-align: right; padding: 4px 0;">Rp ${item.subtotal.toLocaleString("id-ID")}</td>
      </tr>
    `).join("")

    const total = Number(transaction.total_harga)

    const html = `
      <style>
        body { font-family: 'Courier New', monospace; width: 80mm; padding: 10mm; background: white; color: black; }
        .receipt { text-align: center; }
        .header { font-size: 16px; font-weight: bold; }
        .divider { border-top: 1px solid #000; margin: 8px 0; }
        .info-row { display: flex; justify-content: space-between; font-size: 11px; margin: 3px 0; }
        table { width: 100%; font-size: 11px; border-collapse: collapse; }
        .total-row { display: flex; justify-content: space-between; font-weight: bold; font-size: 13px; margin-top: 10px; border-top: 1px solid #000; padding-top: 8px; }
      </style>
      <div class="receipt">
        <div class="header">Prima Catra</div>
        <div class="divider"></div>
        <div class="info-row"><span>No Struk</span><span>#${transaction.transaksi_id.toString().padStart(4, "0")}</span></div>
        <div class="info-row"><span>Tanggal</span><span>${dateStr}</span></div>
        <div class="info-row"><span>Kasir</span><span>${transaction.user?.username || "Kasir"}</span></div>
        <div class="divider"></div>
        <table><tbody>${itemsHTML}</tbody></table>
        <div class="total-row"><span>TOTAL</span><span>Rp ${total.toLocaleString("id-ID")}</span></div>
        <div class="info-row" style="margin-top: 5px;"><span>Metode</span><span>${metodeLabel}</span></div>
        <div class="divider"></div>
        <div style="font-size: 10px; margin-top: 10px;">Terima kasih!</div>
      </div>
    `
    exportToPDF(html, `Struk-${transaction.transaksi_id}`)
  }

  return (
    <div className="space-y-6 p-6 font-sans">
      {/* Header Halaman & Tombol Biru Standar */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white tracking-tight">Transaksi</h1>
        <Button 
          onClick={() => setShowForm(true)} 
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 h-11 shadow-sm transition-all"
        >
          <Plus className="w-5 h-5 mr-2" />
          Transaksi Baru
        </Button>
      </div>

      {/* Form Overlay */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-xl shadow-2xl">
            <TransactionForm 
              userId={userId} 
              onSubmit={handleSuccess}
              onCancel={() => setShowForm(false)}
            />
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedTransaction && (
        <TransactionDetail
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          onDownload={handleDownloadReceipt}
        />
      )}

      {/* Riwayat Table Section */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-700 bg-slate-800/50">
          <h2 className="text-lg font-semibold text-white">Riwayat Transaksi</h2>
        </div>
        <div className="p-0">
          <TransactionTable
            transactions={transactions}
            onView={setSelectedTransaction}
          />
        </div>
      </div>
    </div>
  )
}