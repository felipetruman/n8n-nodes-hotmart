/**
 * Test Data Builder para Paginação
 */

export interface PaginationParams {
  page?: number;
  items?: number;
  max_items?: number;
}

export interface PaginationResponse<T> {
  items: T[];
  page_info: {
    total_results: number;
    results_per_page: number;
    total_pages?: number;
    next_page_token?: string;
    prev_page_token?: string;
  };
}

export class PaginationBuilder {
  private params: PaginationParams = {
    page: 1,
    items: 50,
  };

  withPage(page: number): this {
    this.params.page = page;
    return this;
  }

  withItemsPerPage(items: number): this {
    this.params.items = items;
    return this;
  }

  withMaxItems(maxItems: number): this {
    this.params.max_items = maxItems;
    return this;
  }

  firstPage(): this {
    return this.withPage(1);
  }

  /**
   * Cria resposta paginada
   */
  static createResponse<T>(
    items: T[],
    page: number,
    itemsPerPage: number,
    totalItems: number
  ): PaginationResponse<T> {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    
    return {
      items,
      page_info: {
        total_results: totalItems,
        results_per_page: itemsPerPage,
        total_pages: totalPages,
        next_page_token: page < totalPages ? `page_${page + 1}` : undefined,
        prev_page_token: page > 1 ? `page_${page - 1}` : undefined,
      },
    };
  }

  /**
   * Simula múltiplas páginas de dados
   */
  static simulatePages<T>(
    allItems: T[],
    itemsPerPage: number = 50
  ): PaginationResponse<T>[] {
    const pages: PaginationResponse<T>[] = [];
    const totalPages = Math.ceil(allItems.length / itemsPerPage);

    for (let page = 1; page <= totalPages; page++) {
      const start = (page - 1) * itemsPerPage;
      const end = start + itemsPerPage;
      const pageItems = allItems.slice(start, end);

      pages.push(this.createResponse(pageItems, page, itemsPerPage, allItems.length));
    }

    return pages;
  }

  /**
   * Cria parâmetros para testar limites
   */
  static edgeCases(): PaginationParams[] {
    return [
      new PaginationBuilder().withPage(1).withItemsPerPage(1).build(), // Mínimo
      new PaginationBuilder().withPage(1).withItemsPerPage(100).build(), // Máximo típico
      new PaginationBuilder().withPage(999).withItemsPerPage(50).build(), // Página alta
      new PaginationBuilder().withMaxItems(1).build(), // Limite total mínimo
      new PaginationBuilder().withMaxItems(10000).build(), // Limite total alto
    ];
  }

  build(): PaginationParams {
    return { ...this.params };
  }

  /**
   * Converte para query params
   */
  toQueryParams(): { [key: string]: string } {
    const queryParams: { [key: string]: string } = {};
    
    if (this.params.page) {
      queryParams.page = this.params.page.toString();
    }
    
    if (this.params.items) {
      queryParams.items = this.params.items.toString();
    }
    
    if (this.params.max_items) {
      queryParams.max_items = this.params.max_items.toString();
    }
    
    return queryParams;
  }
}