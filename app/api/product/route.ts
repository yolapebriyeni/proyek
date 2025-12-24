// app/api/product/route.ts → VERSI FINAL ANTI-ERROR KATEGORI_ID

import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'

const prisma = new PrismaClient()

export async function GET() {
  try {
    const products = await prisma.produk.findMany({
      include: {
        kategori: {
          select: { nama_kategori: true }
        }
      },
      orderBy: { produk_id: 'desc' }
    })

    const result = products.map(p => ({
      produk_id: p.produk_id,
      nama_produk: p.nama_produk,
      harga: Number(p.harga),
      stok: p.stok,
      kategori_id: p.kategori_id || null,
      nama_kategori: p.kategori?.nama_kategori || 'Tanpa Kategori'
    }))

    return NextResponse.json(result)
  } catch (error) {
    console.error('GET produk error:', error)
    return NextResponse.json({ error: 'Gagal ambil produk' }, { status: 500 })
  }
}

// POST → tambah produk
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { nama_produk, harga, stok, kategori_id } = body

    const product = await prisma.produk.create({
      data: {
        nama_produk: nama_produk.trim(),
        harga: Number(harga),
        stok: Number(stok),
        kategori_id: (kategori_id && !isNaN(parseInt(kategori_id as string))) 
          ? parseInt(kategori_id as string) 
          : null
      }
    })

    return NextResponse.json({ success: true, product }, { status: 201 })
  } catch (error: any) {
    console.error('POST produk error:', error)
    return NextResponse.json({ error: error.message || 'Gagal tambah produk' }, { status: 500 })
  }
}

// PUT → edit produk (sama!)
export async function PUT(req: Request) {
  try {
    const body = await req.json()
    const { produk_id, nama_produk, harga, stok, kategori_id } = body

    await prisma.produk.update({
      where: { produk_id: Number(produk_id) },
      data: {
        nama_produk: nama_produk.trim(),
        harga: Number(harga),
        stok: Number(stok),
        kategori_id: (kategori_id && !isNaN(parseInt(kategori_id as string))) 
          ? parseInt(kategori_id as string) 
          : null
      }
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('PUT produk error:', error)
    return NextResponse.json({ error: error.message || 'Gagal update' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID wajib' }, { status: 400 })

    await prisma.produk.delete({
      where: { produk_id: Number(id) }
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('DELETE produk error:', error)
    return NextResponse.json({ error: 'Gagal hapus produk' }, { status: 500 })
  }
}