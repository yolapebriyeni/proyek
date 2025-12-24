import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const { username, password, role } = await request.json()

    const existing = await prisma.user.findUnique({ where: { username } })
    if (existing) return NextResponse.json({ success: false, message: 'Username sudah ada' }, { status: 400 })

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: { username, password: hashedPassword, role }
    })

    const { password: _, ...safeUser } = user
    return NextResponse.json({ success: true, user: safeUser })
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Gagal daftar' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}