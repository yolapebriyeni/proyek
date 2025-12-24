"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, X } from "lucide-react"
  
interface TransactionFormProps {
  onSubmit: (data: any) => void
  onCancel: () => void
  userId: string
}

export function TransactionForm({ onSubmit, onCancel, userId }: TransactionFormProps) {
  const [products, setProducts] = useState<any[]>([])
  const [items, setItems] = useState<Array<{ produk_id: number; nama_produk: string; harga: number; qty: number; subtotal: number }>>([])
  const [selectedProductId, setSelectedProductId] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState<"tunai" | "transfer" | "qris">("tunai")
  const [uangDiterima, setUangDiterima] = useState<string>("")

  useEffect(() => {
    fetch('/api/product')
      .then(r => r.json())
      .then(setProducts)
      .catch(() => alert("Gagal ambil produk"))
  }, [])

  const formatRibuan = (val: string) => {
    return val.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  }

  const handleAddItem = () => {
    const selectedProduct = products.find(p => p.produk_id === Number(selectedProductId))
    if (!selectedProduct || quantity <= 0) return alert("Pilih produk & isi jumlah!")
    
    // Validasi stok tambahan saat input
    if (selectedProduct.stok < quantity) return alert(`Stok tidak mencukupi! Sisa stok: ${selectedProduct.stok}`)

    const existIndex = items.findIndex(item => item.produk_id === selectedProduct.produk_id)
    if (existIndex >= 0) {
      setItems(items.map((item, i) => 
        i === existIndex 
          ? { ...item, qty: item.qty + quantity, subtotal: (item.qty + quantity) * item.harga }
          : item
      ))
    } else {
      setItems([...items, {
        produk_id: selectedProduct.produk_id,
        nama_produk: selectedProduct.nama_produk,
        harga: selectedProduct.harga,
        qty: quantity,
        subtotal: selectedProduct.harga * quantity
      }])
    }
    setSelectedProductId("")
    setQuantity(1)
  }

  const total = items.reduce((sum, item) => sum + item.subtotal, 0)
  const nominalUangDiterima = Number(uangDiterima.replace(/\./g, "")) || 0
  const kembalian = Math.max(0, nominalUangDiterima - total)

  const handleSubmit = async () => {
    if (items.length === 0) return alert("Keranjang masih kosong!")
    if (paymentMethod === "tunai" && nominalUangDiterima < total) return alert("Uang diberikan tidak mencukupi!")

    const payload = {
      user_id: Number(userId),
      metode_pembayaran: paymentMethod,
      items: items.map(item => ({
        produk_id: item.produk_id,
        qty: item.qty,
        harga_satuan: item.harga
      })),
      total_harga: total,
      uang_diterima: paymentMethod === "tunai" ? nominalUangDiterima : total
    }
    onSubmit(payload)
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-4"> 
      <Card className="bg-slate-800 border-slate-700 shadow-2xl max-h-[90vh] overflow-y-auto font-sans scrollbar-hide">
        <style jsx global>{`
          .scrollbar-hide::-webkit-scrollbar { display: none; }
          .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>

        <CardHeader className="border-b border-slate-700/50 pb-4 sticky top-0 bg-slate-800 z-10">
          <CardTitle className="text-white text-lg font-bold">Transaksi Baru</CardTitle>
        </CardHeader>

        <CardContent className="space-y-5 pt-6">
          {/* PILIH PRODUK */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Pilih Produk</label>
            <div className="flex gap-2">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="flex-1 h-9 px-3 bg-slate-700 border border-slate-600 rounded-md text-white outline-none text-sm focus:ring-1 focus:ring-blue-500"
              >
                <option value="">-- Pilih Produk --</option>
                {/* FILTER: Hanya produk dengan stok > 0 yang muncul */}
                {products
                  .filter(p => p.stok > 0)
                  .map(p => (
                    <option key={p.produk_id} value={p.produk_id}>
                      {p.nama_produk} - Rp {p.harga.toLocaleString()} (Sisa: {p.stok})
                    </option>
                ))}
              </select>
              <Input
                type="number"
                value={quantity}
                onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-16 h-9 bg-slate-700 border-slate-600 text-white text-center"
              />
              <Button onClick={handleAddItem} className="bg-blue-600 hover:bg-blue-700 h-9 px-3">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* KERANJANG */}
          {items.length > 0 && (
            <div className="bg-slate-900/40 rounded-lg p-3 border border-slate-700/50 max-h-40 overflow-y-auto scrollbar-hide">
              {items.map((item, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-slate-700 last:border-0 text-xs text-slate-300">
                  <span>{item.nama_produk} <span className="text-blue-400 font-bold">x{item.qty}</span></span>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">Rp {item.subtotal.toLocaleString()}</span>
                    <button onClick={() => setItems(items.filter((_, idx) => idx !== i))} className="text-slate-500 hover:text-red-400">
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TOTAL DISPLAY */}
          <div className="flex justify-between items-center py-3 border-y border-slate-700/50">
            <span className="text-xs text-slate-400 font-bold uppercase">Total:</span>
            <span className="text-3xl font-black text-blue-500">
              Rp {total.toLocaleString("id-ID")}
            </span>
          </div>

          {/* METODE PEMBAYARAN */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Metode Pembayaran</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full h-9 px-3 bg-slate-700 border border-slate-600 rounded-md text-white text-sm outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="tunai">Tunai</option>
                <option value="transfer">Transfer Bank</option>
                <option value="qris">QRIS</option>
              </select>
            </div>

            {paymentMethod === "tunai" && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Uang Diberikan</label>
                <Input
                  type="text"
                  value={uangDiterima}
                  onChange={(e) => setUangDiterima(formatRibuan(e.target.value))}
                  className="bg-slate-700 border-slate-600 text-white text-base h-10 font-medium"
                  placeholder="0"
                />
              </div>
            )}
          </div>

          {/* KALKULASI BOX */}
          {paymentMethod === "tunai" && (
            <div className="bg-slate-900/60 rounded-lg p-4 space-y-2 border border-slate-700 shadow-inner">
              <div className="flex justify-between text-[11px] text-slate-400 border-b border-slate-700 pb-2">
                <span>Uang Diberikan:</span>
                <span className="text-slate-200">Rp {nominalUangDiterima.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-[11px] text-green-500 font-bold uppercase tracking-wider">Uang Kembalian:</span>
                <span className="text-2xl font-black text-green-500">
                  Rp {kembalian.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          )}

          {/* ACTION BUTTONS */}
          <div className="flex justify-end gap-2 pt-2 pb-2">
            <Button type="button" onClick={onCancel} variant="ghost" className="h-9 text-xs text-slate-400 hover:text-white px-4">
              Batal
            </Button>
            <Button 
              type="button" 
              onClick={handleSubmit} 
              disabled={items.length === 0}
              className="bg-green-600 hover:bg-green-700 h-9 text-xs font-bold px-6 text-white shadow-lg"
            >
              Selesaikan Transaksi
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}