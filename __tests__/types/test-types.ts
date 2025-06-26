import { INodeExecutionData, IDataObject } from 'n8n-workflow';

/**
 * Tipos auxiliares para testes - Define estruturas esperadas
 */

// Metadata de paginação
export interface PaginationMetadata {
  type: 'pagination';
  operation: string;
  itemsCount: number;
  totalItems: number;
  totalPages: number;
  currentPage: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  pagesProcessed?: number;
  pagination: {
    results_per_page: number;
    has_more_pages: boolean;
    next_page: number | null;
    total_results?: number;
    status: 'TOTAL_CONHECIDO' | 'TOTAL_ESTIMADO' | 'PROCESSAMENTO_COMPLETO';
  };
  aiSummary: string;
}

// Metadata de informação da API
export interface ApiInfoMetadata {
  type: 'api_info';
  operation: string;
  warning?: string;
  error?: string;
}

// Resultado com metadata de paginação
export interface PaginatedNodeResult extends INodeExecutionData {
  json: IDataObject & {
    metadata: PaginationMetadata;
  };
}

// Para acessar propriedades específicas do _metadata
export interface MetadataJson extends IDataObject {
  metadata: {
    type: string;
    operation?: string;
    pagination: {
      status: string;
      total_results?: number;
      total_pages?: number;
      items_returned?: number;
      has_more?: boolean;
      results_per_page?: number;
      next_page_token?: string;
      warning?: string;
      note?: string;
      [key: string]: any;
    };
    [key: string]: any;
  };
  [key: string]: any;
}

// Resultado com metadata de erro
export interface ErrorNodeResult extends INodeExecutionData {
  json: IDataObject & {
    metadata: ApiInfoMetadata;
    error?: string;
  };
}

// Resposta da API Hotmart com paginação
export interface HotmartPaginatedResponse<T = any> {
  items: T[];
  page_info?: {
    results_per_page?: number;
    next_page_token?: string;
    total_results?: number;
    has_more_pages?: boolean;
  };
}

// Helpers para type guards
export function isPaginatedResult(result: INodeExecutionData): result is PaginatedNodeResult {
  const metadata = result.json.metadata as any;
  return metadata?.type === 'pagination';
}

export function isErrorResult(result: INodeExecutionData): result is ErrorNodeResult {
  const metadata = result.json.metadata as any;
  return metadata?.type === 'api_info' && 'error' in result.json;
}

// Tipos para estrutura de campos
export interface FieldStructure {
  name: string;
  type: string;
  required?: boolean;
  hasOptions?: number;
  conditional?: boolean;
}

// Type guard para INodeProperties
export function isNodeProperty(obj: any): obj is { name: string; type: string; [key: string]: any } {
  return obj && typeof obj.name === 'string';
}

// Mock types
export interface MockExecuteFunctions {
  getNodeParameter: jest.Mock;
  getNode: jest.Mock;
  continueOnFail: jest.Mock;
  logger?: {
    debug: jest.Mock;
    error: jest.Mock;
    info: jest.Mock;
    warn: jest.Mock;
  };
}