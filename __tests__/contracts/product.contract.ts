/**
 * Contrato da API para Produtos
 */

import { z } from 'zod';

/**
 * Schema do Produto Hotmart
 */
export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  ucode: z.string(),
  price: z.object({
    value: z.number().positive(),
    currency_code: z.string().length(3),
  }),
  status: z.enum(['ACTIVE', 'INACTIVE', 'PRIVATE']),
  creation_date: z.number().int().positive(),
  has_co_production: z.boolean(),
  commission: z.number().min(0).max(100).optional(),
});

/**
 * Schema para lista de produtos
 */
export const ProductListSchema = z.array(ProductSchema);

/**
 * Schema para resposta paginada de produtos
 */
export const ProductPaginatedResponseSchema = z.object({
  items: z.array(ProductSchema),
  page_info: z.object({
    total_results: z.number().int().min(0),
    results_per_page: z.number().int().min(1),
    total_pages: z.number().int().min(0).optional(),
  }),
});

/**
 * Tipos TypeScript inferidos dos schemas
 */
export type Product = z.infer<typeof ProductSchema>;
export type ProductList = z.infer<typeof ProductListSchema>;
export type ProductPaginatedResponse = z.infer<typeof ProductPaginatedResponseSchema>;

/**
 * Validadores de contrato
 */
export const ProductContract = {
  /**
   * Valida um produto individual
   */
  validateProduct(data: unknown): Product {
    return ProductSchema.parse(data);
  },

  /**
   * Valida lista de produtos
   */
  validateProductList(data: unknown): ProductList {
    return ProductListSchema.parse(data);
  },

  /**
   * Valida resposta paginada
   */
  validatePaginatedResponse(data: unknown): ProductPaginatedResponse {
    return ProductPaginatedResponseSchema.parse(data);
  },

  /**
   * Verifica se um produto está ativo
   */
  isActive(product: Product): boolean {
    return product.status === 'ACTIVE';
  },

  /**
   * Verifica se um produto tem coprodução
   */
  hasCoProduction(product: Product): boolean {
    return product.has_co_production;
  },
};