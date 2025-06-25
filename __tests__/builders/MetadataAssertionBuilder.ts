import { INodeExecutionData } from 'n8n-workflow';
import { MetadataJson } from '../types/test-types';

/**
 * Expected metadata structure for assertions
 */
export interface ExpectedMetadata {
  status: string;
  totalResults?: number;
  itemsReturned?: number;
  totalPages?: number;
  hasMore?: boolean;
  hasWarning?: boolean;
  warningContains?: string;
  hasError?: boolean;
}

/**
 * Builder class for asserting pagination metadata
 */
export class MetadataAssertionBuilder {
  /**
   * Asserts that the result contains metadata as the first item
   */
  static assertHasMetadata(result: INodeExecutionData[][]): void {
    expect(result).toBeDefined();
    expect(result).toHaveLength(1);
    expect(result[0]).toBeDefined();
    expect(result[0].length).toBeGreaterThan(0);
    expect(result[0][0].json).toHaveProperty('_metadata');
  }

  /**
   * Asserts the complete metadata structure is present and valid
   */
  static assertMetadataStructure(result: INodeExecutionData[][]): void {
    this.assertHasMetadata(result);
    
    const metadata = (result[0][0].json as MetadataJson)._metadata;
    
    // Check top-level metadata
    expect(metadata).toHaveProperty('type', 'api_info');
    expect(metadata).toHaveProperty('pagination');
    
    // Check pagination structure
    const pagination = metadata.pagination;
    expect(pagination).toHaveProperty('results_per_page');
    expect(pagination).toHaveProperty('total_results');
    expect(pagination).toHaveProperty('items_returned');
    expect(pagination).toHaveProperty('total_pages');
    expect(pagination).toHaveProperty('has_more');
    expect(pagination).toHaveProperty('status');
    
    // Check data types
    expect(typeof pagination.results_per_page).toBe('number');
    expect(typeof pagination.total_results).toBe('number');
    expect(typeof pagination.items_returned).toBe('number');
    expect(typeof pagination.total_pages).toBe('number');
    expect(typeof pagination.has_more).toBe('boolean');
    expect(typeof pagination.status).toBe('string');
    
    // Optional fields
    if (pagination.next_page_token !== undefined) {
      expect(typeof pagination.next_page_token).toBe('string');
    }
    if (pagination.warning !== undefined) {
      expect(typeof pagination.warning).toBe('string');
    }
    if (pagination.note !== undefined) {
      expect(typeof pagination.note).toBe('string');
    }
    if (pagination.error !== undefined) {
      expect(typeof pagination.error).toBe('string');
    }
  }

  /**
   * Asserts a specific status value
   */
  static assertStatus(result: INodeExecutionData[][], expectedStatus: string): void {
    this.assertHasMetadata(result);
    const metadata = (result[0][0].json as MetadataJson)._metadata;
    expect(metadata.pagination.status).toBe(expectedStatus);
  }

  /**
   * Asserts warning presence and content
   */
  static assertWarning(
    result: INodeExecutionData[][], 
    warningType: 'partial' | 'estimated' | 'none'
  ): void {
    this.assertHasMetadata(result);
    const metadata = (result[0][0].json as MetadataJson)._metadata;
    
    switch (warningType) {
      case 'partial':
        expect(metadata.pagination.warning).toBeDefined();
        expect(metadata.pagination.warning).toContain('Use "Retornar Todos os Resultados" = true');
        break;
      
      case 'estimated':
        expect(metadata.pagination.warning).toBeDefined();
        expect(metadata.pagination.warning).toContain('API não retornou total_results');
        break;
      
      case 'none':
        expect(metadata.pagination.warning).toBeUndefined();
        break;
    }
  }

  /**
   * Asserts multiple metadata properties at once
   */
  static assertMetadata(result: INodeExecutionData[][], expected: ExpectedMetadata): void {
    this.assertHasMetadata(result);
    const metadata = (result[0][0].json as MetadataJson)._metadata;
    const pagination = metadata.pagination;
    
    // Status
    expect(pagination.status).toBe(expected.status);
    
    // Numbers
    if (expected.totalResults !== undefined) {
      expect(pagination.total_results).toBe(expected.totalResults);
    }
    if (expected.itemsReturned !== undefined) {
      expect(pagination.items_returned).toBe(expected.itemsReturned);
    }
    if (expected.totalPages !== undefined) {
      expect(pagination.total_pages).toBe(expected.totalPages);
    }
    
    // Boolean flags
    if (expected.hasMore !== undefined) {
      expect(pagination.has_more).toBe(expected.hasMore);
    }
    
    // Warning
    if (expected.hasWarning !== undefined) {
      if (expected.hasWarning) {
        expect(pagination.warning).toBeDefined();
        if (expected.warningContains) {
          expect(pagination.warning).toContain(expected.warningContains);
        }
      } else {
        expect(pagination.warning).toBeUndefined();
      }
    }
    
    // Error
    if (expected.hasError !== undefined) {
      if (expected.hasError) {
        expect(pagination.error).toBeDefined();
      } else {
        expect(pagination.error).toBeUndefined();
      }
    }
  }

  /**
   * Asserts that items count matches metadata
   */
  static assertItemCountMatchesMetadata(result: INodeExecutionData[][]): void {
    this.assertHasMetadata(result);
    
    const metadata = (result[0][0].json as MetadataJson)._metadata;
    const itemsReturned = metadata.pagination.items_returned;
    
    // Total items should be metadata + actual items
    const actualItemCount = result[0].length - 1; // -1 for metadata
    expect(actualItemCount).toBe(itemsReturned);
  }

  /**
   * Asserts pagination was executed (for returnAll=true scenarios)
   */
  static assertPaginationExecuted(result: INodeExecutionData[][], expectedPages: number): void {
    this.assertHasMetadata(result);
    const metadata = (result[0][0].json as MetadataJson)._metadata;
    
    expect(metadata.pagination.status).toMatch(/DADOS_COMPLETOS|PAGINACAO_EXECUTADA/);
    expect(metadata.pagination.total_pages).toBe(expectedPages);
    expect(metadata.pagination.has_more).toBe(false);
    expect(metadata.pagination.note).toContain(`Paginação automática processou ${expectedPages} página`);
  }

  /**
   * Asserts valid pagination status
   */
  static assertValidStatus(result: INodeExecutionData[][]): void {
    this.assertHasMetadata(result);
    const metadata = (result[0][0].json as MetadataJson)._metadata;
    
    const validStatuses = [
      'DADOS_COMPLETOS',
      'PAGINACAO_EXECUTADA',
      'DADOS_PARCIAIS',
      'TOTAL_ESTIMADO',
      'TOTAL_DESCONHECIDO',
      'ERRO_PAGINACAO'
    ];
    
    expect(validStatuses).toContain(metadata.pagination.status);
  }

  /**
   * Gets the metadata object for custom assertions
   */
  static getMetadata(result: INodeExecutionData[][]): any {
    this.assertHasMetadata(result);
    return (result[0][0].json as MetadataJson)._metadata;
  }

  /**
   * Asserts error metadata
   */
  static assertErrorMetadata(result: INodeExecutionData[][], expectedError: string): void {
    this.assertHasMetadata(result);
    const metadata = (result[0][0].json as MetadataJson)._metadata;
    
    expect(metadata.pagination.status).toBe('ERRO_PAGINACAO');
    expect(metadata.pagination.error).toBe(expectedError);
    expect(metadata.pagination.warning).toContain('Erro ao processar paginação');
  }
}