import { createFileRoute } from '@tanstack/react-router'
import { ProductsList } from '@/features/ecommerce/products-list'

export const Route = createFileRoute('/_authenticated/ecommerce/products/')({
  component: ProductsList,
})
