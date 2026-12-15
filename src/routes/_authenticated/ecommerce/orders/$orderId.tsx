import { createFileRoute } from '@tanstack/react-router'
import { OrderDetail } from '@/features/ecommerce/order-detail'

export const Route = createFileRoute(
  '/_authenticated/ecommerce/orders/$orderId'
)({
  component: RouteComponent,
})

// eslint-disable-next-line react-refresh/only-export-components
function RouteComponent() {
  const { orderId } = Route.useParams()
  return <OrderDetail orderId={orderId} />
}
