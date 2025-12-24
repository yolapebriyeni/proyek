// components/products/products-page.tsx → VERSI FINAL 100% REAL DATABASE

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, RefreshCw } from "lucide-react"
import { ProductForm } from "./product-form"
import { ProductTable } from "./product-table"

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(false)

  // Ambil data dari API (Prisma + DB beneran)
  const loadProducts = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/product')
      const data = await res.json()
      setProducts(data)
    } catch (error) {
      alert("Gagal memuat produk dari database")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  // Filter berdasarkan nama produk atau kategori
  const filteredProducts = products.filter((p) =>
    p.nama_produk.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.nama_kategori || "").toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Tambah / Edit
  const handleSubmit = async (data: any) => {
    const method = editingProduct ? "PUT" : "POST"
    const url = "/api/product"

    try {
      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      loadProducts() // refresh dari DB
      setShowForm(false)
      setEditingProduct(null)
    } catch (error) {
      alert("Gagal menyimpan produk")
    }
  }

  // Hapus
  const handleDelete = async (id: number) => {
    if (!confirm("Yakin hapus produk ini?")) return

    try {
      await fetch(`/api/product?id=${id}`, { method: "DELETE" })
      loadProducts()
    } catch (error) {
      alert("Gagal menghapus produk")
    }
  }

  // Edit
  const handleEdit = (product: any) => {
    setEditingProduct(product)
    setShowForm(true)
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header + Search + Tambah */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Manajemen Produk</h1>
        
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Cari produk atau kategori..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-slate-800 border-slate-700 text-white w-full sm:w-64"
            />
          </div>

          <Button onClick={() => loadProducts()} size="icon" variant="outline" disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>

          <Button
            onClick={() => {
              setEditingProduct(null)
              setShowForm(true)
            }}
            className="bg-blue-600 hover:bg-blue-700 gap-2"
          >
            <Plus className="w-4 h-4" />
            Tambah Produk
          </Button>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-2xl">
            <ProductForm
              initialData={editingProduct || undefined}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false)
                setEditingProduct(null)
              }}
            />
          </div>
        </div>
      )}

      {/* Tabel Produk */}
      {loading ? (
        <div className="text-center py-10 text-slate-400">Memuat produk...</div>
      ) : (
        <ProductTable
          products={filteredProducts}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}