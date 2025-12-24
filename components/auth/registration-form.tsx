"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, CheckCircle, Eye, EyeOff } from "lucide-react"

export function RegistrationForm({ onSwitchToLogin }: any) {
  const [formData, setFormData] = useState({ username: "", password: "", confirmPassword: "", role: "kasir" })
  const [showPw, setShowPw] = useState(false)
  const [showCPw, setShowCPw] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: any) => {
    e.preventDefault()
    if (formData.password !== formData.confirmPassword) return setError("Password tidak cocok")
    setLoading(true)
    setError("")
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: formData.username, password: formData.password, role: formData.role })
      })
      const data = await res.json()
      if (data.success) { setSuccess(true); setTimeout(onSwitchToLogin, 2000) }
      else setError(data.message)
    } catch { setError("Gagal terhubung") }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-slate-800 border-slate-700 shadow-2xl">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center mb-4"><span className="text-4xl font-bold text-white font-sans">K</span></div>
          <CardTitle className="text-white text-2xl font-bold font-sans">Daftar Akun Baru</CardTitle>
          <p className="text-slate-400 text-sm font-sans">Buat akun untuk memulai</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg flex items-center gap-2"><AlertCircle size={16}/>{error}</div>}
            {success && <div className="p-3 bg-green-500/10 border border-green-500/30 text-green-400 text-sm rounded-lg flex items-center gap-2"><CheckCircle size={16}/>Pendaftaran Berhasil!</div>}
            
            <Input placeholder="Username" value={formData.username} onChange={(e)=>setFormData({...formData, username: e.target.value})} className="bg-slate-700 border-slate-600 text-white font-sans" required />
            
            <div className="relative">
              <Input type={showPw ? "text" : "password"} placeholder="Password" value={formData.password} onChange={(e)=>setFormData({...formData, password: e.target.value})} className="bg-slate-700 border-slate-600 text-white pr-10 font-sans" required />
              <button type="button" onClick={()=>setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
                {/* HAPUS BAGIAN DI BAWAH INI UNTUK MENGHILANGKAN MATA HITAM */}
                {/* {showPw ? <EyeOff size={18}/> : <Eye size={18}/>} */}
                
                {/* GANTI DENGAN INI SAJA */}
                <Eye size={18}/>
              </button>
            </div>

            <div className="relative">
              <Input type={showCPw ? "text" : "password"} placeholder="Konfirmasi Password" value={formData.confirmPassword} onChange={(e)=>setFormData({...formData, confirmPassword: e.target.value})} className="bg-slate-700 border-slate-600 text-white pr-10 font-sans" required />
              <button type="button" onClick={()=>setShowCPw(!showCPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
                {/* HAPUS BAGIAN DI BAWAH INI UNTUK MENGHILANGKAN MATA HITAM */}
                {/* {showCPw ? <EyeOff size={18}/> : <Eye size={18}/>} */}

                {/* GANTI DENGAN INI SAJA */}
                <Eye size={18}/>
              </button>
            </div>

            <select value={formData.role} onChange={(e)=>setFormData({...formData, role: e.target.value})} className="w-full p-2.5 bg-slate-700 border border-slate-600 text-white rounded-lg outline-none font-sans">
              <option value="kasir">Kasir</option>
              <option value="owner">Pemilik Toko</option>
            </select>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-800 font-sans" disabled={loading}>{loading ? "Mendaftar..." : "Daftar Akun"}</Button>
            <div className="text-center pt-2 font-sans"><button type="button" onClick={onSwitchToLogin} className="text-sm text-blue-400 hover:underline">Sudah punya akun? Masuk di sini</button></div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}