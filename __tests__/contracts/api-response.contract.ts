/**
 * Contrato Base para Respostas da API Hotmart
 */

import { z } from 'zod';

/**
 * Schema base para respostas paginadas
 */
export const PaginatedResponseSchema = z.object({
  items: z.array(z.any()),
  page_info: z.object({
    total_results: z.number().int().min(0),
    results_per_page: z.number().int().min(1),
    total_pages: z.number().int().min(0).optional(),
    next_page_token: z.string().optional(),
    prev_page_token: z.string().optional(),
  }),
});

/**
 * Schema para respostas de erro
 */
export const ErrorResponseSchema = z.object({
  code: z.string(),
  message: z.string(),
  errors: z.array(z.object({
    field: z.string(),
    message: z.string(),
  })).optional(),
});

/**
 * Schema para resposta de sucesso simples
 */
export const SuccessResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: z.any().optional(),
});

/**
 * Validador genérico para arrays de itens
 */
export function createArrayResponseSchema<T extends z.ZodType>(itemSchema: T) {
  return z.array(itemSchema);
}

/**
 * Validador genérico para respostas paginadas
 */
export function createPaginatedResponseSchema<T extends z.ZodType>(itemSchema: T) {
  return z.object({
    items: z.array(itemSchema),
    page_info: z.object({
      total_results: z.number().int().min(0),
      results_per_page: z.number().int().min(1),
      total_pages: z.number().int().min(0).optional(),
      next_page_token: z.string().optional(),
      prev_page_token: z.string().optional(),
    }),
  });
}

/**
 * Type guards para verificar tipos de resposta
 */
export function isPaginatedResponse(response: any): response is z.infer<typeof PaginatedResponseSchema> {
  return response && 'items' in response && 'page_info' in response;
}

export function isErrorResponse(response: any): response is z.infer<typeof ErrorResponseSchema> {
  return response && 'code' in response && 'message' in response;
}

export function isSuccessResponse(response: any): response is z.infer<typeof SuccessResponseSchema> {
  return response && 'success' in response && response.success === true;
}