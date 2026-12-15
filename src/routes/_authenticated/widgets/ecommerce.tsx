import { createFileRoute } from '@tanstack/react-router'
import { EcommerceWidgetsGallery } from '@/features/widgets/ecommerce-widgets'

export const Route = createFileRoute('/_authenticated/widgets/ecommerce')({
  component: EcommerceWidgetsGallery,
})
