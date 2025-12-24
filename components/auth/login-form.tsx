"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Eye, EyeOff } from "lucide-react"

export function LoginForm({ onLogin, onSwitchToRegistration }: any) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: any) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      const data = await res.json()
      if (data.success) onLogin(data.user)
      else setError(data.message)
    } catch (err) { 
      setError("Gagal terhubung ke server") 
    } finally { 
      setLoading(false) 
    }
  }

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-slate-800 border-slate-700 shadow-2xl">
        <CardHeader className="space-y-1 text-left border-none">
          <div className="text-white text-xl font-bold mb-2">Prima Catra</div>
          <CardTitle className="text-white text-lg">Masuk ke Sistem</CardTitle>
          <CardDescription className="text-slate-400">
            Masukkan Username dan Password untuk melanjutkan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg flex items-center gap-2">
                <AlertCircle size={16}/>{error}
              </div>
            )}
            
            <div className="space-y-2 text-left">
              <label className="text-sm text-slate-200 font-medium">Username</label>
              <Input 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                className="bg-slate-700 border-slate-600 text-white focus:ring-blue-500" 
                placeholder="Username" 
              />
            </div>

            <div className="space-y-2 text-left">
              <label className="text-sm text-slate-200 font-medium">Password</label>
              <div className="relative">
                <Input 
                  type={showPassword ? "text" : "password"} 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="bg-slate-700 border-slate-600 text-white pr-10 focus:ring-blue-500" 
                  placeholder="Password" 
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700 font-semibold py-6 mt-2" 
              disabled={loading}
            >
              {loading ? "Sedang masuk..." : "Masuk"}
            </Button>

            <div className="text-center pt-6 border-t border-slate-700/50 mt-4">
              <p className="text-sm text-slate-400">
                Belum punya akun?{" "}
                <button 
                  type="button"
                  onClick={onSwitchToRegistration} 
                  className="text-blue-400 hover:text-blue-300 font-medium underline underline-offset-4 transition-colors"
                >
                  Daftar sekarang
                </button>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}