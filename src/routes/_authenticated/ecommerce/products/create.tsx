import { createFileRoute } from '@tanstack/react-router'
import { ProductCreate } from '@/features/ecommerce/product-create'

export const Route = createFileRoute(
  '/_authenticated/ecommerce/products/create'
)({
  component: ProductCreate,
})
