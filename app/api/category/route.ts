// app/api/category/route.ts → VERSI FINAL YANG PASTI JALAN 1000%

import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'

const prisma = new PrismaClient()

// GET → udah bener
export async function GET() {
  try {
    const categories = await prisma.kategori.findMany({
      orderBy: { nama_kategori: 'asc' }
    })
    return NextResponse.json(categories)
  } catch (error) {
    console.error('GET kategori error:', error)
    return NextResponse.json({ error: 'Gagal ambil kategori' }, { status: 500 })
  }
}

// POST → udah bener
export async function POST(req: Request) {
  try {
    const { nama_kategori } = await req.json()
    if (!nama_kategori?.trim()) {
      return NextResponse.json({ error: 'Nama kategori wajib diisi' }, { status: 400 })
    }

    const category = await prisma.kategori.create({
      data: { nama_kategori: nama_kategori.trim() }
    })

    return NextResponse.json(category, { status: 201 })
  } catch (error: any) {
    console.error('POST kategori error:', error)
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Kategori sudah ada' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Gagal tambah kategori' }, { status: 500 })
  }
}

// PUT → TAMBAHIN TRY/CATCH (INI YANG KURANG!!!)
export async function PUT(req: Request) {
  try {
    const { kategori_id, nama_kategori } = await req.json()
    
    if (!kategori_id || !nama_kategori?.trim()) {
      return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 })
    }

    await prisma.kategori.update({
      where: { kategori_id: Number(kategori_id) },
      data: { nama_kategori: nama_kategori.trim() }
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('PUT kategori error:', error)
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Gagal update kategori' }, { status: 500 })
  }
}

// DELETE → TAMBAHIN TRY/CATCH (INI JUGA KURANG!!!)
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json({ error: 'ID wajib diisi' }, { status: 400 })
    }

    await prisma.kategori.delete({
      where: { kategori_id: Number(id) }
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('DELETE kategori error:', error)
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 404 })
    }
    if (error.code === 'P2003') {
      return NextResponse.json({ error: 'Kategori masih digunakan produk, tidak bisa dihapus' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Gagal hapus kategori' }, { status: 500 })
  }
}