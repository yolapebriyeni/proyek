"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Edit2, Trash2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([])
  const [newCategory, setNewCategory] = useState("")
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingName, setEditingName] = useState("")
  const [loading, setLoading] = useState(false)

  // AMBIL DATA DARI API (REAL DATABASE!)
  const loadCategories = async () => {
    try {
      const res = await fetch('/api/category')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setCategories(data)
    } catch (error) {
      alert("Gagal memuat kategori")
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  // TAMBAH KATEGORI
  const handleAddCategory = async () => {
    if (!newCategory.trim()) return alert("Isi nama kategori!")

    setLoading(true)
    await fetch('/api/category', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nama_kategori: newCategory.trim() })
    })

    setNewCategory("")
    loadCategories()
    setLoading(false)
  }

  // EDIT KATEGORI
  const handleUpdateCategory = async () => {
    if (!editingName.trim() || !editingId) return

    await fetch('/api/category', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kategori_id: editingId, nama_kategori: editingName.trim() })
    })

    setEditingId(null)
    setEditingName("")
    loadCategories()
  }

  // HAPUS KATEGORI
  const handleDeleteCategory = async (id: number) => {
    if (!confirm("Yakin hapus kategori ini? Produk terkait akan jadi 'Tanpa Kategori'")) return

    await fetch(`/api/category?id=${id}`, { method: 'DELETE' })
    loadCategories()
  }

  return (
    <div className="space-y-6 p-6">
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white text-2xl">Tambah Kategori</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
              placeholder="Nama kategori baru..."
              className="bg-slate-700 border-slate-600 text-white"
              disabled={loading}
            />
            <Button onClick={handleAddCategory} disabled={loading} className="bg-blue-600 hover:bg-blue-700 gap-2">
              <Plus className="w-4 h-4" />
              Tambah
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {categories.map((cat) => (
          <Card key={cat.kategori_id} className="bg-slate-800 border-slate-700 hover:border-blue-600 transition-all">
            <CardContent className="pt-6">
              {editingId === cat.kategori_id ? (
                <div className="space-y-3">
                  <Input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleUpdateCategory} className="flex-1 bg-green-600">
                      Simpan
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { setEditingId(null); setEditingName("") }} className="flex-1">
                      Batal
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="text-xl font-bold text-white">{cat.nama_kategori}</h3>
                  {/* <p className="text-sm text-slate-400 mt-2">ID: {cat.kategori_id}</p> */}
                  <div className="flex gap-2 mt-5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(cat.kategori_id)
                        setEditingName(cat.nama_kategori)
                      }}
                      className="flex-1 bg-slate-700 hover:bg-slate-600"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteCategory(cat.kategori_id)}
                      className="flex-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}