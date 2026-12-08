import { httpClient } from "../../../lib/axios";
import type { Product } from "../../../store/state";

export interface DummyJsonProduct {
  id: number;
  title: string;
  description?: string;
  category: string;
  price: number;
  discountPercentage?: number;
  rating?: number;
  images?: string[];
  thumbnail?: string;
}

interface DummyJsonProductsResponse {
  products: DummyJsonProduct[];
  total: number;
  skip: number;
  limit: number;
}

const formatCategoryName = (slug: string): string =>
  slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export const mapDummyProduct = (item: DummyJsonProduct): Product => {
  const images =
    item.images && item.images.length > 0
      ? item.images
      : item.thumbnail
      ? [item.thumbnail]
      : [];

  const discountPct = item.discountPercentage
    ? Math.round(item.discountPercentage)
    : 0;

  return {
    id: item.id,
    title: item.title,
    price: item.price,
    description: item.description,
    category: {
      id: item.id,
      name: formatCategoryName(item.category || "general"),
      slug: item.category || "general",
    },
    images,
    img: item.thumbnail || images[0],
    slug: item.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, ""),
    rating: item.rating ? Math.round(item.rating * 10) / 10 : 4.5,
    discount: discountPct >= 5 ? `-${discountPct}%` : undefined,
    oldPrice:
      discountPct >= 5
        ? Math.round(item.price / (1 - discountPct / 100))
        : undefined,
    isNew: item.id % 4 === 0,
  };
};

const BASE_URL = "/products";

const ProductServices = {
  getAll: async (
    offset = 0,
    limit = 50,
    categorySlug?: string
  ): Promise<Product[]> => {
    const skip = Math.max(0, offset);
    const url = categorySlug
      ? `${BASE_URL}/category/${encodeURIComponent(categorySlug)}`
      : BASE_URL;

    const res = await httpClient.get<DummyJsonProductsResponse>(url, {
      params: { skip, limit },
    });
    return (res.data.products || []).map(mapDummyProduct);
  },

  getById: async (id: number): Promise<Product> => {
    const res = await httpClient.get<DummyJsonProduct>(`${BASE_URL}/${id}`);
    return mapDummyProduct(res.data);
  },

  getBySlug: async (slug: string): Promise<Product> => {
    const query = slug.replace(/-/g, " ");
    const res = await httpClient.get<DummyJsonProductsResponse>(
      `${BASE_URL}/search`,
      { params: { q: query, limit: 1 } }
    );
    const first = res.data.products?.[0];
    if (!first) {
      throw new Error("Product not found");
    }
    return mapDummyProduct(first);
  },

  getRelatedById: async (id: number): Promise<Product[]> => {
    const product = await ProductServices.getById(id);
    const categorySlug = product.category?.slug;
    const list = await ProductServices.getAll(0, 8, categorySlug);
    return list.filter((p) => p.id !== id);
  },
};

export default ProductServices;

