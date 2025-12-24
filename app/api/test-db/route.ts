import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'

const prisma = new PrismaClient()

export async function GET() {
  const products = await prisma.produk.findMany({
    include: { kategori: true },
    orderBy: { nama_produk: 'asc' }
  })
  return NextResponse.json(products)
}