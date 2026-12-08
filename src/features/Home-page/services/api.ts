/* eslint-disable @typescript-eslint/no-explicit-any */

import { httpClient } from "../../../lib/axios";
import ProductServices from "../../Products-page/services/api";

export interface Category {
  id: number;
  name: string;
  slug: string;
  image: string;
}

interface DummyJsonCategory {
  slug: string;
  name: string;
  url: string;
}

const BASE_URL = "/products/categories";

const CategoryServices = {
  getAll: async (): Promise<Category[]> => {
    const res = await httpClient.get<DummyJsonCategory[]>(BASE_URL);
    return (res.data || []).map((cat, index) => ({
      id: index + 1,
      name: cat.name,
      slug: cat.slug,
      image: "",
    }));
  },

  getById: async (id: number): Promise<Category> => {
    const categories = await CategoryServices.getAll();
    const found = categories.find((cat) => cat.id === id);
    if (!found) throw new Error(`Category with id ${id} not found`);
    return found;
  },

  getBySlug: async (slug: string): Promise<Category> => {
    const categories = await CategoryServices.getAll();
    const found = categories.find((cat) => cat.slug === slug);
    if (!found) throw new Error(`Category with slug ${slug} not found`);
    return found;
  },

  getProductsByCategoryId: async (
    id: number,
    offset = 0,
    limit = 20
  ): Promise<any[]> => {
    const category = await CategoryServices.getById(id);
    return ProductServices.getAll(offset, limit, category.slug);
  },
};

export default CategoryServices;
