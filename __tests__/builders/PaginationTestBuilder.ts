import { IDataObject } from 'n8n-workflow';
import { PaginatedApiResponse } from '../../nodes/Hotmart/v1/helpers/paginationMetadata';

/**
 * Options for creating paginated responses
 */
export interface CreateResponseOptions {
  items: IDataObject[];
  totalResults?: number;
  resultsPerPage?: number;
  hasNextPage?: boolean;
  nextPageToken?: string;
  pageNumber?: number;
}

/**
 * Options for simulating multi-page scenarios
 */
export interface MultiPageOptions {
  itemsPerPage: number;
  totalItems: number;
  includeTotal: boolean;
  startFrom?: number;
}

/**
 * Edge case scenario definition
 */
export interface EdgeCaseScenario {
  name: string;
  description: string;
  response: PaginatedApiResponse;
  expectedStatus: string;
  expectedWarning?: string;
}

/**
 * Builder class for creating pagination test scenarios
 */
export class PaginationTestBuilder {
  /**
   * Creates a paginated API response with the given options
   */
  static createPaginatedResponse(options: CreateResponseOptions): PaginatedApiResponse {
    const {
      items,
      totalResults,
      resultsPerPage = 50,
      hasNextPage = false,
      nextPageToken
    } = options;

    const response: PaginatedApiResponse = {
      items: items || []
    };

    // Add page_info if any pagination data is provided
    if (totalResults !== undefined || hasNextPage || nextPageToken) {
      response.page_info = {
        results_per_page: resultsPerPage
      };

      if (totalResults !== undefined) {
        response.page_info.total_results = totalResults;
      }

      if (nextPageToken) {
        response.page_info.next_page_token = nextPageToken;
      }
    }

    return response;
  }

  /**
   * Simulates multiple pages of results for testing pagination flow
   */
  static simulateMultiPageScenario(options: MultiPageOptions): PaginatedApiResponse[] {
    const {
      itemsPerPage,
      totalItems,
      includeTotal,
      startFrom = 0
    } = options;

    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const responses: PaginatedApiResponse[] = [];

    for (let page = 0; page < totalPages; page++) {
      const startIndex = page * itemsPerPage + startFrom;
      const endIndex = Math.min(startIndex + itemsPerPage, totalItems + startFrom);
      const pageItems: IDataObject[] = [];

      // Create items for this page
      for (let i = startIndex; i < endIndex; i++) {
        pageItems.push({
          id: i,
          name: `Item ${i}`,
          created_at: new Date().toISOString(),
          status: 'active'
        });
      }

      const isLastPage = page === totalPages - 1;
      
      responses.push(this.createPaginatedResponse({
        items: pageItems,
        totalResults: includeTotal ? totalItems : undefined,
        resultsPerPage: itemsPerPage,
        hasNextPage: !isLastPage,
        nextPageToken: !isLastPage ? `page_${page + 2}` : undefined,
        pageNumber: page + 1
      }));
    }

    return responses;
  }

  /**
   * Generates common edge case scenarios for pagination testing
   */
  static generateEdgeCases(): EdgeCaseScenario[] {
    return [
      {
        name: 'Empty results with total',
        description: 'API returns no items but provides total count',
        response: this.createPaginatedResponse({
          items: [],
          totalResults: 0,
          resultsPerPage: 50
        }),
        expectedStatus: 'DADOS_PARCIAIS',
        expectedWarning: undefined
      },
      {
        name: 'Empty results without total',
        description: 'API returns no items and no total count',
        response: this.createPaginatedResponse({
          items: [],
          resultsPerPage: 50
        }),
        expectedStatus: 'TOTAL_ESTIMADO',
        expectedWarning: 'API não retornou total_results. Mostrando 0 registros desta página.'
      },
      {
        name: 'Single item equals total',
        description: 'API returns one item that matches total count',
        response: this.createPaginatedResponse({
          items: [{ id: 1, name: 'Single Item' }],
          totalResults: 1,
          resultsPerPage: 50
        }),
        expectedStatus: 'DADOS_PARCIAIS',
        expectedWarning: undefined
      },
      {
        name: 'Partial page with known total',
        description: 'API returns partial results with known total',
        response: this.createPaginatedResponse({
          items: Array(25).fill(null).map((_, i) => ({ id: i })),
          totalResults: 100,
          resultsPerPage: 50,
          hasNextPage: true,
          nextPageToken: 'next_page'
        }),
        expectedStatus: 'DADOS_PARCIAIS',
        expectedWarning: 'Mostrando apenas 25 de 100 registros. Use "Retornar Todos os Resultados" = true para obter todos.'
      },
      {
        name: 'Full page without total',
        description: 'API returns full page but no total count',
        response: this.createPaginatedResponse({
          items: Array(50).fill(null).map((_, i) => ({ id: i })),
          resultsPerPage: 50,
          hasNextPage: true,
          nextPageToken: 'next_page'
        }),
        expectedStatus: 'TOTAL_ESTIMADO',
        expectedWarning: 'API não retornou total_results. Mostrando 50 registros desta página.'
      },
      {
        name: 'Missing page_info',
        description: 'API returns items but no page_info structure',
        response: {
          items: Array(10).fill(null).map((_, i) => ({ id: i }))
        },
        expectedStatus: 'TOTAL_ESTIMADO',
        expectedWarning: 'API não retornou total_results. Mostrando 10 registros desta página.'
      },
      {
        name: 'Total at root level',
        description: 'API returns total_results at root level instead of page_info',
        response: {
          items: Array(5).fill(null).map((_, i) => ({ id: i })),
          total_results: 20,
          results_per_page: 10
        } as PaginatedApiResponse,
        expectedStatus: 'DADOS_PARCIAIS',
        expectedWarning: 'Mostrando apenas 5 de 20 registros. Use "Retornar Todos os Resultados" = true para obter todos.'
      },
      {
        name: 'Null items array',
        description: 'API returns null instead of empty array',
        response: {
          items: null as any,
          page_info: {
            total_results: 0,
            results_per_page: 50
          }
        },
        expectedStatus: 'DADOS_PARCIAIS',
        expectedWarning: undefined
      },
      {
        name: 'Very large dataset',
        description: 'API indicates very large total count',
        response: this.createPaginatedResponse({
          items: Array(50).fill(null).map((_, i) => ({ id: i })),
          totalResults: 1000000,
          resultsPerPage: 50,
          hasNextPage: true,
          nextPageToken: 'page_2'
        }),
        expectedStatus: 'DADOS_PARCIAIS',
        expectedWarning: 'Mostrando apenas 50 de 1000000 registros. Use "Retornar Todos os Resultados" = true para obter todos.'
      }
    ];
  }

  /**
   * Creates a sample item for testing
   */
  static createSampleItem(index: number = 0): IDataObject {
    return {
      id: `item_${index}`,
      name: `Sample Item ${index}`,
      description: `This is sample item number ${index}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      status: 'active',
      value: Math.floor(Math.random() * 1000),
      metadata: {
        source: 'test',
        version: '1.0'
      }
    };
  }

  /**
   * Creates multiple sample items
   */
  static createSampleItems(count: number, startFrom: number = 0): IDataObject[] {
    return Array(count).fill(null).map((_, i) => this.createSampleItem(startFrom + i));
  }
}