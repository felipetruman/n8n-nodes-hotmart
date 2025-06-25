import { processPaginatedResults, extractPaginationInfo, createErrorMetadata } from '../../../nodes/Hotmart/v1/helpers/paginationMetadata';
import { createMockExecuteFunctions } from '../../helpers/testHelpers';
import { IExecuteFunctions } from 'n8n-workflow';
import { MetadataJson } from '../../types/test-types';

describe('Pagination Metadata Helper', () => {
  let mockThis: IExecuteFunctions;

  beforeEach(() => {
    jest.clearAllMocks();
    mockThis = createMockExecuteFunctions();
    mockThis.getNode = jest.fn().mockReturnValue({ name: 'Hotmart' });
  });

  describe('processPaginatedResults', () => {
    it('should handle empty items array with apiResponse', () => {
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: [],
        itemIndex: 0,
        returnAll: false,
        apiResponse: {
          page_info: {
            results_per_page: 50
          }
        },
        requestedLimit: 50
      });

      expect(result).toHaveLength(1); // metadata only
      expect(result[0].json).toHaveProperty('metadata');
      
      // Type assertion com o tipo auxiliar
      const resultJson = result[0].json as MetadataJson;
      expect(resultJson.metadata.pagination.status).toBe('TOTAL_ESTIMADO');
    });

    it('should handle undefined items', () => {
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: undefined as any,
        itemIndex: 0,
        returnAll: false,
        apiResponse: {
          page_info: {
            results_per_page: 50
          }
        },
        requestedLimit: 50
      });

      expect(result).toHaveLength(1); // metadata only
      expect(result[0].json).toHaveProperty('metadata');
    });

    it('should handle null items', () => {
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: null as any,
        itemIndex: 0,
        returnAll: false,
        apiResponse: {
          page_info: {
            results_per_page: 50
          }
        },
        requestedLimit: 50
      });

      expect(result).toHaveLength(1); // metadata only
      expect(result[0].json).toHaveProperty('metadata');
    });

    it('should handle returnAll=true with valid total_results', () => {
      const items = [{ id: 1 }, { id: 2 }];
      
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: items,
        itemIndex: 0,
        returnAll: true,
        apiResponse: {
          page_info: {
            total_results: 100,
            results_per_page: 50
          }
        },
        pagesProcessed: 2
      });

      expect(result).toHaveLength(3); // metadata + 2 items
      
      const resultJson = result[0].json as MetadataJson;
      expect(resultJson.metadata.pagination.status).toBe('PAGINACAO_EXECUTADA');
      expect(resultJson.metadata.pagination.total_pages).toBe(2);
    });

    it('should handle returnAll=true without total_results', () => {
      const items = [{ id: 1 }, { id: 2 }];
      
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: items,
        itemIndex: 0,
        returnAll: true,
        apiResponse: {
          page_info: {
            results_per_page: 50
          }
        },
        pagesProcessed: 1
      });

      expect(result).toHaveLength(3); // metadata + 2 items
      
      const resultJson = result[0].json as MetadataJson;
      expect(resultJson.metadata.pagination.status).toBe('DADOS_COMPLETOS');
    });

    it('should handle no apiResponse', () => {
      const items = [{ id: 1 }];
      
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: items,
        itemIndex: 0,
        returnAll: false,
        apiResponse: undefined,
        requestedLimit: 50
      });

      expect(result).toHaveLength(1); // just the item, no metadata when no apiResponse
      expect(result[0].json).toEqual({ id: 1 });
    });

    it('should handle apiResponse with total_results at root level', () => {
      const items = [{ id: 1 }];
      
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: items,
        itemIndex: 0,
        returnAll: false,
        apiResponse: {
          total_results: 5,
          results_per_page: 2
        },
        requestedLimit: 50
      });

      expect(result).toHaveLength(2); // metadata + 1 item
      
      const resultJson = result[0].json as MetadataJson;
      expect(resultJson.metadata.pagination.total_results).toBe(5);
      expect(resultJson.metadata.pagination.total_pages).toBe(1); // Math.ceil(5/50) - usando requestedLimit
    });

    it('should handle complete data when items equal total_results in returnAll', () => {
      const items = [{ id: 1 }, { id: 2 }];
      
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: items,
        itemIndex: 0,
        returnAll: true,
        apiResponse: {
          page_info: {
            total_results: 2,
            results_per_page: 50
          }
        },
        pagesProcessed: 1
      });

      expect(result).toHaveLength(3); // metadata + 2 items
      
      const resultJson = result[0].json as MetadataJson;
      expect(resultJson.metadata.pagination.status).toBe('DADOS_COMPLETOS');
    });
  });

  describe('extractPaginationInfo', () => {
    it('should extract pagination info from response', () => {
      const response = {
        total_results: 100,
        results_per_page: 50
      };

      const result = extractPaginationInfo(response);

      expect(result).toEqual({
        totalResults: 100,
        resultsPerPage: 50
      });
    });

    it('should handle missing total_results', () => {
      const response = {
        results_per_page: 25
      };

      const result = extractPaginationInfo(response);

      expect(result).toEqual({
        totalResults: 0,
        resultsPerPage: 25
      });
    });

    it('should handle missing results_per_page', () => {
      const response = {
        total_results: 75
      };

      const result = extractPaginationInfo(response);

      expect(result).toEqual({
        totalResults: 75,
        resultsPerPage: 500 // default
      });
    });
  });

  describe('processPaginatedResults - warning messages', () => {
    it('should show correct warning when API returns total_results and returnAll=false', () => {
      const items = [{ id: 1 }];
      
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: items,
        itemIndex: 0,
        returnAll: false,
        apiResponse: {
          page_info: {
            total_results: 50,
            results_per_page: 50
          }
        },
        requestedLimit: 50
      });

      const resultJson = result[0].json as MetadataJson;
      expect(resultJson.metadata.pagination.status).toBe('DADOS_PARCIAIS');
      expect(resultJson.metadata.pagination.warning).toBe(
        'Mostrando apenas 1 de 50 registros. Use "Retornar Todos os Resultados" = true para obter todos.'
      );
    });

    it('should show correct warning when API does NOT return total_results', () => {
      const items = [{ id: 1 }, { id: 2 }];
      
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: items,
        itemIndex: 0,
        returnAll: false,
        apiResponse: {
          page_info: {
            results_per_page: 50
            // No total_results
          }
        },
        requestedLimit: 50
      });

      const resultJson = result[0].json as MetadataJson;
      expect(resultJson.metadata.pagination.status).toBe('TOTAL_ESTIMADO');
      expect(resultJson.metadata.pagination.warning).toBe(
        'API não retornou total_results. Mostrando 2 registros.'
      );
    });

    it('should NOT show warning when all data is returned', () => {
      const items = [{ id: 1 }, { id: 2 }];
      
      const result = processPaginatedResults.call(mockThis, {
        executeFn: mockThis,
        items: items,
        itemIndex: 0,
        returnAll: false,
        apiResponse: {
          page_info: {
            total_results: 2,
            results_per_page: 50
          }
        },
        requestedLimit: 50
      });

      const resultJson = result[0].json as MetadataJson;
      expect(resultJson.metadata.pagination.status).toBe('DADOS_COMPLETOS');
      expect(resultJson.metadata.pagination.warning).toBeUndefined();
    });
  });

  describe('createErrorMetadata', () => {
    it('should create error metadata with default items processed', () => {
      const error = new Error('Test error');
      
      const result = createErrorMetadata(error);

      expect(result.pagination).toEqual({
        results_per_page: 0,
        total_results: 0,
        items_returned: 0,
        total_pages: 0,
        has_more: false,
        status: 'ERRO_PAGINACAO',
        error: 'Test error',
        warning: '❌ Erro ao processar paginação. Dados podem estar incompletos.'
      });
    });

    it('should create error metadata with specified items processed', () => {
      const error = new Error('API timeout');
      
      const result = createErrorMetadata(error, 25);

      expect(result.pagination).toEqual({
        results_per_page: 0,
        total_results: 0,
        items_returned: 25,
        total_pages: 0,
        has_more: false,
        status: 'ERRO_PAGINACAO',
        error: 'API timeout',
        warning: '❌ Erro ao processar paginação. Dados podem estar incompletos.'
      });
    });
  });
});