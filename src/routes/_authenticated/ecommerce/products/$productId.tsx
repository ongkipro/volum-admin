import { createFileRoute } from '@tanstack/react-router'
import { ProductDetail } from '@/features/ecommerce/product-detail'

export const Route = createFileRoute(
  '/_authenticated/ecommerce/products/$productId'
)({
  component: RouteComponent,
})

// eslint-disable-next-line react-refresh/only-export-components
function RouteComponent() {
  const { productId } = Route.useParams()
  return <ProductDetail productId={productId} />
}
