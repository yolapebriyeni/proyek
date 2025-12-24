import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()

    const user = await prisma.user.findUnique({ where: { username } })

    if (user && (await bcrypt.compare(password, user.password))) {
      const { password: _, ...safeUser } = user
      return NextResponse.json({ success: true, user: safeUser })
    }

    return NextResponse.json({ success: false, message: 'Username atau password salah' }, { status: 401 })
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}