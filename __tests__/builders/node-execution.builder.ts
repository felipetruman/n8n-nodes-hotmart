/**
 * Test Data Builder para Node Execution Data do n8n
 */

import { INodeExecutionData } from 'n8n-workflow';

export class NodeExecutionDataBuilder {
  private data: INodeExecutionData = {
    json: {},
  };

  withJson(json: any): this {
    this.data.json = json;
    return this;
  }

  withBinary(binary: any): this {
    this.data.binary = binary;
    return this;
  }

  withPairedItem(pairedItem: any): this {
    this.data.pairedItem = pairedItem;
    return this;
  }

  /**
   * Cria dados de execução a partir de um array de objetos
   */
  static fromArray(items: any[]): INodeExecutionData[] {
    return items.map(item => 
      new NodeExecutionDataBuilder()
        .withJson(item)
        .build()
    );
  }

  /**
   * Cria dados de execução com paginação
   */
  static withPagination(items: any[], page: number, totalPages: number, totalItems: number): INodeExecutionData[] {
    return [
      ...NodeExecutionDataBuilder.fromArray(items),
      new NodeExecutionDataBuilder()
        .withJson({
          _pagination: {
            page,
            total_pages: totalPages,
            total_items: totalItems,
            items_per_page: items.length,
            has_next: page < totalPages,
            has_previous: page > 1,
          },
        })
        .build(),
    ];
  }

  /**
   * Cria dados de execução com erro
   */
  static withError(error: Error | string): INodeExecutionData[] {
    return [
      new NodeExecutionDataBuilder()
        .withJson({
          error: typeof error === 'string' ? error : error.message,
          stack: typeof error === 'object' ? error.stack : undefined,
        })
        .build(),
    ];
  }

  /**
   * Cria dados vazios (common pattern no n8n)
   */
  static empty(): INodeExecutionData[] {
    return [];
  }

  /**
   * Cria dados de sucesso simples
   */
  static success(message: string = 'Operation completed successfully'): INodeExecutionData[] {
    return [
      new NodeExecutionDataBuilder()
        .withJson({ success: true, message })
        .build(),
    ];
  }

  build(): INodeExecutionData {
    return { ...this.data };
  }
}