"use client";

import { use } from "react";
import { ProductDetailView } from "@/features/products/components/product-detail-view";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = use(params);
  return <ProductDetailView productId={id} />;
}
