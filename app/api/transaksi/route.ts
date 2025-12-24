// app/api/transaksi/route.ts → VERSI FINAL SESUAI SCHEMA KAMU!

import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'

const prisma = new PrismaClient()

export async function GET() {
  try {
    const transaksi = await prisma.transaksi.findMany({
      include: {
        user: { select: { username: true } },
        detailtransaksi: {
          include: {
            produk: {
              select: { nama_produk: true, harga: true }
            }
          }
        }
      },
      orderBy: { transaksi_id: 'desc' }
    })
    return NextResponse.json(transaksi)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Gagal ambil transaksi' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { user_id, metode_pembayaran, items } = await req.json()

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Keranjang kosong' }, { status: 400 })
    }

    const result = await prisma.$transaction(async (tx) => {
      const total_harga = items.reduce((sum: number, item: any) => sum + item.harga_satuan * item.qty, 0)

      const trans = await tx.transaksi.create({
        data: {
          user_id: Number(user_id),
          total_harga,
          metode_pembayaran,
          tanggal_waktu: new Date()
        }
      })

      for (const item of items) {
        await tx.detailtransaksi.create({
          data: {
            transaksi_id: trans.transaksi_id,
            produk_id: Number(item.produk_id),
            qty: Number(item.qty),
            subtotal: item.harga_satuan * item.qty
          }
        })

        await tx.produk.update({
          where: { produk_id: Number(item.produk_id) },
          data: { stok: { decrement: Number(item.qty) } }
        })
      }

      return trans
    })

    return NextResponse.json({ success: true, transaksi: result }, { status: 201 })
  } catch (error: any) {
    console.error('Transaksi error:', error)
    return NextResponse.json({ error: error.message || 'Gagal transaksi' }, { status: 500 })
  }
}