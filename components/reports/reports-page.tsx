"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { exportToCSV, exportToPDF, generateReportHTML } from "@/lib/export-utils"
import { Download, Printer, Calendar } from "lucide-react"

interface ReportsPageProps {
  userRole: "kasir" | "owner"
}

export default function ReportsPage({ userRole }: ReportsPageProps) {
  const [reportType, setReportType] = useState<"daily" | "monthly">("daily")
  const [transaksiList, setTransaksiList] = useState<any[]>([])
  const [kategoriList, setKategoriList] = useState<any[]>([])

  const todayIso = new Date().toISOString().split('T')[0]
  const [filterDate, setFilterDate] = useState<string>(todayIso)
  const [filterMonth, setFilterMonth] = useState<number>(new Date().getMonth())
  const [filterYear, setFilterYear] = useState<number>(new Date().getFullYear())

  const years = Array.from({ length: new Date().getFullYear() - 2019 }, (_, i) => 2020 + i)
  const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]

  useEffect(() => {
    fetch('/api/transaksi')
      .then((r) => r.json())
      .then((data) => setTransaksiList(data))
      .catch(() => setTransaksiList([]))

    fetch('/api/category')
      .then((r) => r.json())
      .then((data) => setKategoriList(data))
      .catch(() => setKategoriList([]))
  }, [])

  // Filter transaksi berdasarkan tanggal atau bulan yang dipilih
  const filteredTransaksi = useMemo(() => {
    return transaksiList.filter((t: any) => {
      const d = new Date(t.tanggal_waktu)
      if (reportType === 'daily') {
        return d.toISOString().split('T')[0] === filterDate
      }
      return d.getMonth() === filterMonth && d.getFullYear() === filterYear
    })
  }, [reportType, transaksiList, filterDate, filterMonth, filterYear])

  // Data untuk Grafik
  const reportData = useMemo(() => {
    const map = new Map<string, { transactions: number; revenue: number }>()
    
    filteredTransaksi.forEach((t: any) => {
      const key = reportType === "daily" 
        ? new Date(t.tanggal_waktu).toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' })
        : new Date(t.tanggal_waktu).toISOString().split('T')[0]
      
      if (!map.has(key)) map.set(key, { transactions: 0, revenue: 0 })
      const current = map.get(key)!
      current.transactions += 1
      current.revenue += Number(t.total_harga)
    })

    return Array.from(map.entries()).map(([label, data]) => ({ 
      display: label, 
      ...data 
    }))
  }, [reportType, filteredTransaksi])

  const totalTransactions = filteredTransaksi.length
  const totalRevenue = filteredTransaksi.reduce((sum, t) => sum + Number(t.total_harga), 0)
  const avgTransaction = totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0

  const handleExport = (type: 'pdf' | 'print' | 'csv') => {
    const title = `Laporan Penjualan ${reportType === "daily" ? "Harian (" + filterDate + ")" : "Bulanan"}`
    
    const summary = [
      { label: "Total Transaksi", value: totalTransactions.toString() },
      { label: "Total Pendapatan", value: `Rp ${totalRevenue.toLocaleString("id-ID")}` },
      { label: "Rata-rata per Transaksi", value: `Rp ${avgTransaction.toLocaleString("id-ID")}` },
    ]

    const headers = ["ID Transaksi", "Waktu", "Kasir", "Total Harga"]
    const tableData = filteredTransaksi.map((t: any) => ({
      "ID Transaksi": `#${t.transaksi_id}`,
      "Waktu": new Date(t.tanggal_waktu).toLocaleTimeString("id-ID"),
      "Kasir": t.user?.username || "Sistem",
      "Total Harga": `Rp ${Number(t.total_harga).toLocaleString("id-ID")}`
    }))

    if (type === 'csv') {
      exportToCSV(tableData, title)
    } else {
      const html = generateReportHTML(title, summary, tableData, headers)
      exportToPDF(html, title)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Filter Section */}
      <div className="flex flex-wrap gap-4 justify-between items-center bg-[#1e293b] p-4 rounded-xl border border-slate-700">
        <div className="flex gap-2">
          <Button onClick={() => setReportType("daily")} className={reportType === "daily" ? "bg-blue-600" : "bg-slate-700"}>Harian</Button>
          <Button onClick={() => setReportType("monthly")} className={reportType === "monthly" ? "bg-blue-600" : "bg-slate-700"}>Bulanan</Button>
        </div>

        <div className="flex items-center gap-3">
          {reportType === "daily" ? (
            <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="bg-slate-900 text-white rounded px-3 py-1.5 border border-slate-700" />
          ) : (
            <div className="flex gap-2">
              <select value={filterMonth} onChange={(e) => setFilterMonth(Number(e.target.value))} className="bg-slate-900 text-white rounded px-2 py-1.5 border border-slate-700">
                {months.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <select value={filterYear} onChange={(e) => setFilterYear(Number(e.target.value))} className="bg-slate-900 text-white rounded px-2 py-1.5 border border-slate-700">
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button onClick={() => handleExport('pdf')} className="bg-red-600 hover:bg-red-700 flex gap-2"><Download size={16} /> PDF</Button>
          <Button onClick={() => handleExport('print')} className="bg-purple-600 hover:bg-purple-700 flex gap-2"><Printer size={16} /> Cetak</Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[#1e293b] border-slate-700 shadow-lg">
          <CardContent className="pt-6">
            <p className="text-slate-400 text-sm font-medium">Total Transaksi</p>
            <h3 className="text-4xl font-bold text-white mt-2">{totalTransactions}</h3>
          </CardContent>
        </Card>
        <Card className="bg-[#1e293b] border-slate-700 shadow-lg">
          <CardContent className="pt-6">
            <p className="text-slate-400 text-sm font-medium">Total Pendapatan</p>
            <h3 className="text-4xl font-bold text-green-400 mt-2">Rp {totalRevenue.toLocaleString("id-ID")}</h3>
          </CardContent>
        </Card>
        <Card className="bg-[#1e293b] border-slate-700 shadow-lg">
          <CardContent className="pt-6">
            <p className="text-slate-400 text-sm font-medium">Rata-rata Transaksi</p>
            <h3 className="text-4xl font-bold text-blue-400 mt-2">Rp {avgTransaction.toLocaleString("id-ID")}</h3>
          </CardContent>
        </Card>
      </div>

      {/* Grafik */}
      <Card className="bg-[#1e293b] border-slate-700 shadow-xl">
        <CardHeader><CardTitle className="text-white">Visualisasi Penjualan</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reportData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="display" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Pendapatan" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Tabel Rincian Transaksi (Baru!) */}
      <Card className="bg-[#1e293b] border-slate-700 shadow-xl overflow-hidden">
        <CardHeader className="bg-slate-800/50 border-b border-slate-700">
          <CardTitle className="text-white flex items-center gap-2">
            <Calendar size={18} className="text-blue-400" />
            Rincian Transaksi 
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-300">
              <thead className="text-xs text-slate-400 uppercase bg-slate-900/50">
                <tr>
                  <th className="px-6 py-4">ID Transaksi</th>
                  <th className="px-6 py-4">Waktu</th>
                  <th className="px-6 py-4">Kasir</th>
                  <th className="px-6 py-4">Metode</th>
                  <th className="px-6 py-4 text-right">Total Harga</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {filteredTransaksi.map((t: any) => (
                  <tr key={t.transaksi_id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-blue-400">#{t.transaksi_id}</td>
                    <td className="px-6 py-4">{new Date(t.tanggal_waktu).toLocaleTimeString("id-ID")}</td>
                    <td className="px-6 py-4">{t.user?.username || "Sistem"}</td>
                    <td className="px-6 py-4"><span className="bg-slate-900 px-2 py-1 rounded text-[10px]">{t.metode_pembayaran}</span></td>
                    <td className="px-6 py-4 text-right font-bold text-white">Rp {Number(t.total_harga).toLocaleString("id-ID")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}