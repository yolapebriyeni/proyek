"use client"

import { useState } from "react"
import { LoginForm } from "@/components/auth/login-form"
import { RegistrationForm } from "@/components/auth/registration-form"
import { Dashboard } from "@/components/dashboard/dashboard"

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<{
    user_id: string
    username: string
    fullName: string
    role: "kasir" | "owner"
  } | null>(null)
  const [isRegistering, setIsRegistering] = useState(false)

  const handleLogin = (userData: {
    user_id: string
    username: string
    fullName: string
    role: "kasir" | "owner"
  }) => {
    setUser(userData)
    setIsLoggedIn(true)
  }

  const handleRegister = (userData: {
    user_id: string
    username: string
    fullName: string
    role: "kasir" | "owner"
  }) => {
    setUser(userData)
    setIsLoggedIn(true)
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setUser(null)
  }

  if (!isLoggedIn) {
    return isRegistering ? (
      <RegistrationForm onRegister={handleRegister} onSwitchToLogin={() => setIsRegistering(false)} />
    ) : (
      <LoginForm onLogin={handleLogin} onSwitchToRegistration={() => setIsRegistering(true)} />
    )
  }

  return <Dashboard user={user!} onLogout={handleLogout} />
}
