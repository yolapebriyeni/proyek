// This file manages all data operations with proper relationships

export interface User {
  user_id: string
  username: string
  password: string
  role: "kasir" | "owner"
  fullName?: string
}

export interface Kategori {
  kategori_id: string
  nama_kategori: string
}

export interface Produk {
  produk_id: string
  nama_produk: string
  harga: number
  stok: number
  kategori_id: string
}

export interface Transaksi {
  transaksi_id: string
  tanggal_waktu: string
  total_harga: number
  metoda_pembayaran: "tunai" | "transfer" | "e-wallet"
  user_id: string
}

export interface DetailTransaksi {
  detail_id: string
  transaksi_id: string
  produk_id: string
  qty: number
  subtotal: number
}

// Initialize demo data
const DEMO_USERS: User[] = [
  { user_id: "1", username: "kasir1", password: "kasir123", role: "kasir", fullName: "Kasir Utama" },
  { user_id: "2", username: "owner", password: "owner123", role: "owner", fullName: "Pemilik Toko" },
]

const DEMO_KATEGORI: Kategori[] = [
  { kategori_id: "1", nama_kategori: "Kertas" },
  { kategori_id: "2", nama_kategori: "Tinta" },
  { kategori_id: "3", nama_kategori: "Buku" },
  { kategori_id: "4", nama_kategori: "Amplop" },
  { kategori_id: "5", nama_kategori: "Alat Tulis" },
]

const DEMO_PRODUK: Produk[] = [
  { produk_id: "1", nama_produk: "Kertas A4 (500 lembar)", harga: 45000, stok: 50, kategori_id: "1" },
  { produk_id: "2", nama_produk: "Tinta Printer Hitam", harga: 85000, stok: 15, kategori_id: "2" },
  { produk_id: "3", nama_produk: "Buku Tulis 100 halaman", harga: 12000, stok: 120, kategori_id: "3" },
  { produk_id: "4", nama_produk: "Amplop Putih (100 pcs)", harga: 25000, stok: 30, kategori_id: "4" },
  { produk_id: "5", nama_produk: "Spidol Permanent (12 warna)", harga: 35000, stok: 8, kategori_id: "5" },
]

const DEMO_TRANSAKSI: Transaksi[] = [
  {
    transaksi_id: "1",
    tanggal_waktu: "2024-01-15 10:30",
    total_harga: 175000,
    metoda_pembayaran: "tunai",
    user_id: "1",
  },
  {
    transaksi_id: "2",
    tanggal_waktu: "2024-01-15 11:45",
    total_harga: 60000,
    metoda_pembayaran: "transfer",
    user_id: "1",
  },
]

const DEMO_DETAIL_TRANSAKSI: DetailTransaksi[] = [
  { detail_id: "1", transaksi_id: "1", produk_id: "1", qty: 2, subtotal: 90000 },
  { detail_id: "2", transaksi_id: "1", produk_id: "2", qty: 1, subtotal: 85000 },
  { detail_id: "3", transaksi_id: "2", produk_id: "3", qty: 5, subtotal: 60000 },
]

// Database operations
export const db = {
  // User operations
  getUsers: (): User[] => {
    const stored = localStorage.getItem("kasir_users")
    return stored ? JSON.parse(stored) : DEMO_USERS
  },

  saveUsers: (users: User[]) => {
    localStorage.setItem("kasir_users", JSON.stringify(users))
  },

  // Kategori operations
  getKategori: (): Kategori[] => {
    const stored = localStorage.getItem("kasir_kategori")
    return stored ? JSON.parse(stored) : DEMO_KATEGORI
  },

  saveKategori: (kategori: Kategori[]) => {
    localStorage.setItem("kasir_kategori", JSON.stringify(kategori))
  },

  // Produk operations
  getProduk: (): Produk[] => {
    const stored = localStorage.getItem("kasir_produk")
    return stored ? JSON.parse(stored) : DEMO_PRODUK
  },

  saveProduk: (produk: Produk[]) => {
    localStorage.setItem("kasir_produk", JSON.stringify(produk))
  },

  // Transaksi operations
  getTransaksi: (): Transaksi[] => {
    const stored = localStorage.getItem("kasir_transaksi")
    return stored ? JSON.parse(stored) : DEMO_TRANSAKSI
  },

  saveTransaksi: (transaksi: Transaksi[]) => {
    localStorage.setItem("kasir_transaksi", JSON.stringify(transaksi))
  },

  // Detail Transaksi operations
  getDetailTransaksi: (): DetailTransaksi[] => {
    const stored = localStorage.getItem("kasir_detail_transaksi")
    return stored ? JSON.parse(stored) : DEMO_DETAIL_TRANSAKSI
  },

  saveDetailTransaksi: (details: DetailTransaksi[]) => {
    localStorage.setItem("kasir_detail_transaksi", JSON.stringify(details))
  },

  // Helper: Get detail transaksi by transaksi_id
  getDetailByTransaksiId: (transaksi_id: string): DetailTransaksi[] => {
    return db.getDetailTransaksi().filter((d) => d.transaksi_id === transaksi_id)
  },

  // Helper: Get produk by kategori_id
  getProdukByKategori: (kategori_id: string): Produk[] => {
    return db.getProduk().filter((p) => p.kategori_id === kategori_id)
  },

  // Helper: Get kategori name by id
  getKategoriName: (kategori_id: string): string => {
    const kategori = db.getKategori().find((k) => k.kategori_id === kategori_id)
    return kategori?.nama_kategori || "Unknown"
  },

  // Helper: Get produk name by id
  getProdukName: (produk_id: string): string => {
    const produk = db.getProduk().find((p) => p.produk_id === produk_id)
    return produk?.nama_produk || "Unknown"
  },

  // Helper: Get user name by id
  getUserName: (user_id: string): string => {
    const user = db.getUsers().find((u) => u.user_id === user_id)
    return user?.fullName || user?.username || "Unknown"
  },
}
