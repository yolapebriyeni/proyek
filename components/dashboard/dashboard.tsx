// components/dashboard/dashboard.tsx → FINAL 100% REAL DATABASE (NO MORE DUMMY!)

"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "./sidebar"

// IMPORT PAKE DEFAULT (TANPA KURUNG KURAWAL!)
import ProductsPage from "../products/products-page"
import CategoriesPage from "../categories/categories-page"
import TransactionsPage from "../transactions/transactions-page"
import ReportsPage from "../reports/reports-page"

type Page = "dashboard" | "products" | "categories" | "transactions" | "reports"

interface DashboardProps {
  user: { user_id: string; username: string; fullName: string; role: "kasir" | "owner" }
  onLogout: () => void
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard")
  const [stats, setStats] = useState({
    totalProducts: 0,
    todayTransactions: 0,
    lowStockCount: 0,
    todayRevenue: 0,
  })

  // AMBIL DATA DARI API (BENERAN DARI DATABASE!)
 const updateStats = async () => {
    try {
      // 1. Ambil data produk & transaksi secara bersamaan
      const [productRes, transaksiRes] = await Promise.all([
        fetch('/api/product'),
        fetch('/api/transaksi')
      ])

      if (!productRes.ok || !transaksiRes.ok) throw new Error("Gagal ambil data")

      const products = await productRes.json()
      const transactions = await transaksiRes.json()

      // 2. Hitung statistik
      const today = new Date().toISOString().split('T')[0] // Format: YYYY-MM-DD
      
      const lowStock = products.filter((p: any) => Number(p.stok) < 10).length

      // Filter transaksi berdasarkan kolom 'tanggal_waktu' dari Prisma kamu
      const todayData = transactions.filter((t: any) => {
        return new Date(t.tanggal_waktu).toISOString().split('T')[0] === today
      })

      // Hitung total pendapatan hari ini
      const revenue = todayData.reduce((acc: number, curr: any) => acc + Number(curr.total_harga), 0)

      setStats({
        totalProducts: products.length,
        todayTransactions: todayData.length,
        lowStockCount: lowStock,
        todayRevenue: revenue,
      })
    } catch (error) {
      console.error("Gagal update stats:", error)
    }
  }

  useEffect(() => {
    updateStats()
    // Refresh stats tiap ganti halaman ke dashboard
    if (currentPage === "dashboard") updateStats()
  }, [currentPage])

  const renderPage = () => {
    switch (currentPage) {
      case "products":
        return <ProductsPage />
      case "categories":
        return <CategoriesPage />
      case "transactions":
        return <TransactionsPage userId={user.user_id} />
      case "reports":
        return user.role === "owner" ? <ReportsPage userRole={user.role} /> : <div className="text-red-400 text-center text-2xl mt-10">Akses Ditolak</div>
      default:
        return <DashboardHome user={user} stats={stats} />
    }
  }

  return (
    <div className="flex h-screen bg-slate-900">
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} onLogout={onLogout} userRole={user.role} />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white">
              {currentPage === "dashboard" && "Dashboard"}
              {currentPage === "products" && "Manajemen Produk"}
              {currentPage === "categories" && "Manajemen Kategori"}
              {currentPage === "transactions" && "Transaksi Kasir"}
              {currentPage === "reports" && "Laporan Penjualan"}
            </h1>
            <p className="text-slate-400 mt-2">
              Selamat datang kembali, <span className="font-semibold text-white">{user.fullName}</span> 
              ({user.role === "owner" ? "Pemilik" : "Kasir"})
            </p>
          </div>
          {renderPage()}
        </div>
      </main>
    </div>
  )
}

// Dashboard Home — CARD STATISTIK
// GANTI DARI SINI SAMPE AKHIR FILE
// GANTI DARI SINI SAMPE AKHIR FILE
// Dashboard Home — CARD STATISTIK (UI DARK MODE - TIDAK WARNA WARNI)
// Dashboard Home — CARD STATISTIK (UI DARK MODE - 3 CARD)
function DashboardHome({ stats }: any) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      
      {/* Total Produk */}
      <div className="bg-[#1e293b]/50 border border-slate-700/50 rounded-xl p-6 text-white shadow-xl hover:border-blue-500 transition-all group relative overflow-hidden">
        <div className="text-slate-400 text-sm font-medium group-hover:text-blue-400">Total Produk</div>
        <div className="text-5xl font-bold mt-4 text-white">
          {stats.totalProducts}
        </div>
        <div className="text-slate-500 text-xs mt-4">Aktif di sistem</div>
        {/* Efek Garis Biru di Samping saat Hover */}
        <div className="absolute left-0 top-0 h-full w-1 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </div>

      {/* Transaksi Hari Ini */}
      <div className="bg-[#1e293b]/50 border border-slate-700/50 rounded-xl p-6 text-white shadow-xl hover:border-blue-500 transition-all group relative overflow-hidden">
        <div className="text-slate-400 text-sm font-medium group-hover:text-blue-400">Transaksi Hari Ini</div>
        <div className="text-5xl font-bold mt-4 text-white">
          {stats.todayTransactions}
        </div>
        <div className="text-slate-500 text-xs mt-4">
          Rp {stats.todayRevenue.toLocaleString("id-ID")}
        </div>
        <div className="absolute left-0 top-0 h-full w-1 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </div>

      {/* Stok Rendah */}
      <div className="bg-[#1e293b]/50 border border-slate-700/50 rounded-xl p-6 text-white shadow-xl hover:border-blue-500 transition-all group relative overflow-hidden">
        <div className="text-slate-400 text-sm font-medium group-hover:text-blue-400">Stok Rendah</div>
        <div className="text-5xl font-bold mt-4 text-white">
          {stats.lowStockCount}
        </div>
        <div className="text-slate-500 text-xs mt-4">Perlu restock segera</div>
        <div className="absolute left-0 top-0 h-full w-1 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </div>

    </div>
  )
}