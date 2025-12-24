// components/products/product-table.tsx → VERSI FINAL (NO MORE DUMMY!)

"use client"

import { Edit2, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ProductTableProps {
  products: any[]  // udah include nama_kategori dari API
  onEdit: (product: any) => void
  onDelete: (id: number) => void
}

export function ProductTable({ products, onEdit, onDelete }: ProductTableProps) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
      <table className="w-full">
        <thead className="bg-slate-700 border-b border-slate-600">
          <tr>
            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-200">Nama Produk</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-200">Kategori</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-200">Harga</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-200">Stok</th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-200">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700">
          {products.map((product) => (
            <tr key={product.produk_id} className="hover:bg-slate-700/50 transition-colors">
              <td className="px-6 py-4 text-sm text-slate-200">{product.nama_produk}</td>
              <td className="px-6 py-4 text-sm text-slate-400">
                {product.nama_kategori || "Tanpa Kategori"}
              </td>
              <td className="px-6 py-4 text-sm text-slate-200">
                Rp {Number(product.harga).toLocaleString("id-ID")}
              </td>
              <td className="px-6 py-4 text-sm">
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    product.stok < 10 
                      ? "bg-red-500/20 text-red-400" 
                      : "bg-green-500/20 text-green-400"
                  }`}
                >
                  {product.stok} unit
                </span>
              </td>
              <td className="px-6 py-4 text-sm flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(product)}
                  className="bg-slate-700 border-slate-600 hover:bg-slate-600"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onDelete(product.produk_id)}
                  className="bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}