import { IExecuteFunctions, INodeExecutionData, IDataObject } from 'n8n-workflow';
import { formatOutput, ApiMetadata } from './outputFormatter';

/**
 * Interface para resposta de API com paginação
 */
export interface PaginatedApiResponse {
  items?: IDataObject[];
  total_results?: number; // Algumas APIs retornam aqui
  results_per_page?: number; // Algumas APIs retornam aqui
  page_info?: {
    next_page_token?: string;
    total_results?: number; // API Hotmart retorna aqui
    results_per_page?: number; // API Hotmart retorna aqui
  };
}

/**
 * Interface para opções de processamento de paginação
 */
export interface PaginationProcessOptions {
  /** Função de execução do n8n */
  executeFn: IExecuteFunctions;
  /** Items retornados pela API */
  items: IDataObject[];
  /** Índice do item atual */
  itemIndex: number;
  /** Resposta completa da API (para extrair metadados) */
  apiResponse?: PaginatedApiResponse;
  /** Se returnAll foi usado */
  returnAll: boolean;
  /** Limite requisitado (quando returnAll=false) */
  requestedLimit?: number;
  /** Total de páginas processadas (quando returnAll=true) */
  pagesProcessed?: number;
}

/**
 * Processa resultados de API com metadados de paginação
 *
 * Esta função centraliza a lógica de adicionar metadados de paginação
 * aos resultados, permitindo que AI Agents entendam quando há mais dados
 * disponíveis na API.
 *
 * @param options Opções de processamento
 * @returns Array de INodeExecutionData com metadados incluídos
 *
 * @example
 * ```typescript
 * // Com paginação completa (returnAll=true)
 * const executionData = processPaginatedResults({
 *   executeFn: this,
 *   items: allItems,
 *   itemIndex: i,
 *   returnAll: true,
 *   apiResponse: firstPageResponse,
 *   pagesProcessed: 3
 * });
 *
 * // Com dados parciais (returnAll=false)
 * const executionData = processPaginatedResults({
 *   executeFn: this,
 *   items: response.items,
 *   itemIndex: i,
 *   returnAll: false,
 *   apiResponse: response,
 *   requestedLimit: 50
 * });
 * ```
 */
export function processPaginatedResults(options: PaginationProcessOptions): INodeExecutionData[] {
  const {
    executeFn,
    items,
    itemIndex,
    apiResponse,
    returnAll,
    requestedLimit = 50,
    pagesProcessed = 1,
  } = options;

  let metadata: ApiMetadata | undefined;

  if (apiResponse) {
    // A API da Hotmart retorna total_results dentro de page_info
    const totalResults = apiResponse.page_info?.total_results || apiResponse.total_results || 0;
    const resultsPerPage =
      apiResponse.page_info?.results_per_page || apiResponse.results_per_page || requestedLimit;
    const hasNextPage = !!apiResponse.page_info?.next_page_token;
    const itemsReturned = items ? items.length : 0;

    if (returnAll) {
      // Metadados para paginação completa
      const hasOriginalTotal = !!(
        apiResponse.page_info?.total_results || apiResponse.total_results
      );

      metadata = {
        pagination: {
          results_per_page: resultsPerPage,
          total_results: hasOriginalTotal ? totalResults : itemsReturned,
          items_returned: itemsReturned,
          total_pages: pagesProcessed,
          has_more: false,
          status: hasOriginalTotal
            ? itemsReturned === totalResults
              ? 'DADOS_COMPLETOS'
              : 'PAGINACAO_EXECUTADA'
            : 'TOTAL_ESTIMADO',
          note: hasOriginalTotal
            ? `Paginação automática processou ${pagesProcessed} página(s)`
            : `API não retornou total_results. Total estimado baseado nos itens retornados.`,
        },
      };
    } else {
      // Metadados para dados parciais
      const hasOriginalTotal = !!(
        apiResponse.page_info?.total_results || apiResponse.total_results
      );

      // Se múltiplas páginas foram processadas mesmo com returnAll=false
      const multiplePages = pagesProcessed > 1;

      metadata = {
        pagination: {
          results_per_page: requestedLimit,
          total_results: totalResults,
          items_returned: itemsReturned,
          total_pages: Math.ceil(totalResults / requestedLimit),
          has_more: hasNextPage && !multiplePages, // Se processou múltiplas páginas, não há mais
          next_page_token: multiplePages ? undefined : apiResponse.page_info?.next_page_token,
          status: hasOriginalTotal
            ? multiplePages
              ? 'PAGINACAO_EXECUTADA'
              : totalResults > itemsReturned
                ? 'DADOS_PARCIAIS'
                : 'DADOS_COMPLETOS'
            : 'TOTAL_ESTIMADO',
          warning: !hasOriginalTotal
            ? `API não retornou total_results. Mostrando ${itemsReturned} registros.`
            : hasOriginalTotal && totalResults > itemsReturned && !multiplePages
              ? `Mostrando apenas ${itemsReturned} de ${totalResults} registros. Use "Retornar Todos os Resultados" = true para obter todos.`
              : undefined,
          note: multiplePages
            ? `Processadas ${pagesProcessed} páginas para obter ${itemsReturned} registros`
            : undefined,
        },
      };
    }
  }

  // Usar formatOutput com metadados
  return formatOutput.call(executeFn, items, itemIndex, metadata);
}

/**
 * Extrai informações de paginação da primeira resposta da API
 *
 * @param response Resposta da API
 * @returns Objeto com total_results e results_per_page
 */
export function extractPaginationInfo(response: PaginatedApiResponse): {
  totalResults: number;
  resultsPerPage: number;
} {
  return {
    totalResults: response.page_info?.total_results || response.total_results || 0,
    resultsPerPage: response.page_info?.results_per_page || response.results_per_page || 500,
  };
}

/**
 * Cria metadados de erro para quando a paginação falha
 *
 * @param error Erro ocorrido
 * @param itemsProcessed Quantos itens foram processados antes do erro
 * @returns Metadados indicando falha na paginação
 */
export function createErrorMetadata(error: Error, itemsProcessed: number = 0): ApiMetadata {
  return {
    pagination: {
      results_per_page: 0,
      total_results: 0,
      items_returned: itemsProcessed,
      total_pages: 0,
      has_more: false,
      status: 'ERRO_PAGINACAO',
      error: error.message,
      warning: '❌ Erro ao processar paginação. Dados podem estar incompletos.',
    },
  };
}
