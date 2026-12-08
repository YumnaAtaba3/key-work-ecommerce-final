import { useQuery, keepPreviousData } from "@tanstack/react-query";
import ProductServices from "../services/api";
import type { Product } from "../../../store/state";

function enrichProducts(products: Product[]): Product[] {
  return products.map((p) => ({
    ...p,
    rating: p.rating ?? Math.round(Math.random() * 5 * 10) / 10,
    discount: p.discount,
    isNew: p.isNew ?? false,
  }));
}

export function useProductByIdQuery(id: number | undefined) {
  return useQuery<Product, Error>({
    queryKey: ["product", id],
    queryFn: async () => {
      if (!id) throw new Error("Product ID is required");
      const product = await ProductServices.getById(id);
      return enrichProducts([product])[0];
    },
    enabled: !!id,
  });
}

export function useRelatedProductsQuery(id: number | undefined, limit = 4) {
  return useQuery<Product[], Error>({
    queryKey: ["relatedProducts", id, limit],
    queryFn: async () => {
      if (!id) throw new Error("Product ID is required");
      const related = await ProductServices.getRelatedById(id);
      return enrichProducts(related.slice(0, limit));
    },
    enabled: !!id,
  });
}

export const useProductsQuery = (
  page: number = 1,
  limit: number = 10,
  categorySlug?: string,
  retryIndex?: number
) => {
  const offset = Math.max(0, (page - 1) * limit);

  return useQuery<Product[], Error>({
    queryKey: ["products", page, limit, categorySlug, retryIndex],
    queryFn: async () => {
      const products = await ProductServices.getAll(offset, limit, categorySlug);
      return enrichProducts(products);
    },
    placeholderData: keepPreviousData,
  });
};

