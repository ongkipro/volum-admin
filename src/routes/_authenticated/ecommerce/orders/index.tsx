import { createFileRoute } from '@tanstack/react-router'
import { OrdersList } from '@/features/ecommerce/orders-list'

export const Route = createFileRoute('/_authenticated/ecommerce/orders/')({
  component: OrdersList,
})
