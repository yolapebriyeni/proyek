"use client"

import { LogOut, Package, Tag, ShoppingCart, BarChart3, Home } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SidebarProps {
  currentPage: string
  onPageChange: (page: any) => void
  onLogout: () => void
  userRole: "kasir" | "owner"   // DIUBAH JADI INI!
}

export function Sidebar({ currentPage, onPageChange, onLogout, userRole }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "products", label: "Produk", icon: Package },
    { id: "categories", label: "Kategori", icon: Tag },
    { id: "transactions", label: "Transaksi", icon: ShoppingCart },
    ...(userRole === "owner" ? [{ id: "reports", label: "Laporan", icon: BarChart3 }] : []),
  ]

  return (
    <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div>
            <div className="font-bold text-white">Prima Catra</div>
            <div className="text-xs text-slate-400">Sistem Kasir</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = currentPage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <Button
          onClick={onLogout}
          variant="outline"
          className="w-full flex items-center gap-2 bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </aside>
  )
}