"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function ProductForm({ onSubmit, onCancel, initialData }: any) {
  const [categories, setCategories] = useState<any[]>([])

  // Fungsi untuk memberi titik ribuan saat tampilan
  const formatRibuan = (val: string | number) => {
    if (!val) return ""
    const str = val.toString().replace(/\D/g, "")
    return str.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  }

  const [form, setForm] = useState({
    nama_produk: initialData?.nama_produk || "",
    harga: initialData?.harga ? formatRibuan(initialData.harga) : "",
    stok: initialData?.stok !== undefined ? initialData.stok.toString() : "",
    kategori_id: initialData?.kategori_id?.toString() || "",
  })

  useEffect(() => {
    fetch('/api/category')
      .then(r => r.json())
      .then(setCategories)
      .catch(() => setCategories([]))
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Hapus titik sebelum dikonversi ke angka untuk dikirim ke database
    const hargaMurni = Number(form.harga.replace(/\./g, ""))
    const stokNum = Number(form.stok)

    if (!form.nama_produk.trim()) {
      alert("Nama produk wajib diisi!")
      return
    }
    if (isNaN(hargaMurni) || hargaMurni <= 0) {
      alert("Harga harus lebih dari 0!")
      return
    }

    const dataToSubmit: any = {
      nama_produk: form.nama_produk.trim(),
      harga: hargaMurni,
      stok: stokNum,
      kategori_id: form.kategori_id === "" || form.kategori_id === "null" 
        ? null 
        : Number(form.kategori_id)
    }

    if (initialData?.produk_id) {
      dataToSubmit.produk_id = initialData.produk_id
    }

    onSubmit(dataToSubmit)
  }

  // Handle perubahan input harga dengan titik otomatis
  const handleHargaChange = (value: string) => {
    const formatted = formatRibuan(value)
    setForm({ ...form, harga: formatted })
  }

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white">
          {initialData ? "Edit Produk" : "Tambah Produk"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-300 block mb-1 font-sans">Nama Produk</label>
              <Input
                value={form.nama_produk}
                onChange={e => setForm({ ...form, nama_produk: e.target.value })}
                className="bg-slate-700 border-slate-600 text-white font-sans"
                placeholder="nama produk"
                required
              />
            </div>

            <div>
              <label className="text-sm text-slate-300 block mb-1 font-sans">Kategori (Opsional)</label>
              <select
                value={form.kategori_id}
                onChange={e => setForm({ ...form, kategori_id: e.target.value })}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white outline-none focus:ring-1 focus:ring-blue-500 font-sans"
              >
                <option value="">Tanpa Kategori</option>
                {categories.map(c => (
                  <option key={c.kategori_id} value={c.kategori_id}>
                    {c.nama_kategori}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-slate-300 block mb-1 font-sans">Harga</label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-slate-400 text-sm">Rp</span>
                <Input
                  type="text"
                  value={form.harga}
                  onChange={e => handleHargaChange(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white pl-9 font-sans [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  placeholder="0"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-slate-300 block mb-1 font-sans">Stok</label>
              <Input
                type="text"
                value={form.stok}
                onChange={e => {
                   const val = e.target.value.replace(/\D/g, "");
                   setForm({ ...form, stok: val });
                }}
                className="bg-slate-700 border-slate-600 text-white font-sans [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="0"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" onClick={onCancel} variant="outline" className="text-slate-300 border-slate-600 hover:bg-slate-700 font-sans">
              Batal
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-sans">
              {initialData ? "Update" : "Tambah"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}