import type { IExecuteFunctions, INodeExecutionData, IDataObject } from 'n8n-workflow';
import { hotmartApiRequestTyped } from '../transport/requestTyped';
import { processPaginatedResults, PaginatedApiResponse } from './paginationMetadata';

/**
 * Interface para configuração da paginação
 */
export interface PaginationConfig<T> {
  /** Função de execução do n8n */
  executeFn: IExecuteFunctions;
  /** Índice do item atual */
  itemIndex: number;
  /** URL da API para fazer as requisições */
  apiUrl: string;
  /** Parâmetros de query iniciais */
  queryParams: IDataObject;
  /** Se deve retornar todos os resultados */
  returnAll: boolean;
  /** Limite total quando returnAll=false */
  limit?: number | string;
  /** Máximo por página quando returnAll=false */
  maxResults?: number | string;
  /** Função opcional para formatar cada item */
  formatItem?: (item: T) => T;
}

/**
 * Interface genérica para respostas paginadas
 */
export interface PaginatedResponse<T> {
  items: T[];
  page_info?: {
    next_page_token?: string;
    total_results?: number;
    results_per_page?: number;
  };
  total_results?: number;
  results_per_page?: number;
}

/**
 * Mapeamento de números em português para valores numéricos
 */
const numberMapping: Record<string, number> = {
  dez: 10,
  vinte: 20,
  trinta: 30,
  quarenta: 40,
  cinquenta: 50,
  cem: 100,
  duzentos: 200,
  quinhentos: 500,
  máximo: 500,
  max: 500,
};

/**
 * Converte valor string (incluindo português) para número
 */
function parseNumberValue(value: number | string, defaultValue: number): number {
  if (typeof value === 'number') {
    return value;
  }

  const normalized = value.trim().toLowerCase();
  return numberMapping[normalized] || parseInt(value) || defaultValue;
}

/**
 * Função genérica para lidar com paginação em todos os endpoints
 *
 * @param config Configuração da paginação
 * @returns Array de INodeExecutionData com metadados incluídos
 */
export async function handlePagination<T extends IDataObject>(
  config: PaginationConfig<T>
): Promise<INodeExecutionData[]> {
  const {
    executeFn,
    itemIndex,
    apiUrl,
    queryParams,
    returnAll,
    limit = 50,
    maxResults = 100,
    formatItem,
  } = config;

  // Clonar queryParams para evitar mutação
  const qs = { ...queryParams };

  if (returnAll) {
    // MODO RETURN ALL: Buscar todos os resultados
    // Inicializar com valor máximo permitido pela API (500)
    qs.max_results = 500;

    // Resultados acumulados
    const allItems: T[] = [];
    let hasMorePages = true;
    let firstPageResponse: PaginatedApiResponse | undefined;
    let pagesProcessed = 0;

    // Loop manual de paginação
    while (hasMorePages) {
      // Log para depuração
      executeFn.logger.debug('[Paginação manual] Requisição com parâmetros:', qs);

      // Fazer requisição
      const response = await hotmartApiRequestTyped<PaginatedResponse<T>>(
        executeFn,
        'GET',
        apiUrl,
        {},
        qs
      );

      // Capturar resposta da primeira página para metadados (sempre)
      if (pagesProcessed === 0 && response) {
        firstPageResponse = response as PaginatedApiResponse;
      }

      // Adicionar itens da página atual
      if (response && response.items && Array.isArray(response.items)) {
        executeFn.logger.debug(`[Paginação manual] Recebidos ${response.items.length} itens`);
        allItems.push(...response.items);
      } else {
        executeFn.logger.debug(`[Paginação manual] Resposta sem items ou items vazio`);
      }

      pagesProcessed++;

      // Verificar se há mais páginas
      if (response && response.page_info && response.page_info.next_page_token) {
        // Tem próxima página, atualizar token
        qs.page_token = response.page_info.next_page_token;
        executeFn.logger.debug(`[Paginação manual] Próxima página disponível: ${qs.page_token}`);

        // Pequeno delay para evitar problemas de rate limit
        await new Promise((resolve) => {
          Promise.resolve().then(resolve);
        });
      } else {
        // Não tem mais páginas
        hasMorePages = false;
        executeFn.logger.debug('[Paginação manual] Fim da paginação');
      }
    }

    executeFn.logger.debug(`[Paginação manual] Total de itens: ${allItems.length}`);

    // Aplicar formatação se fornecida
    const finalItems = formatItem ? allItems.map(formatItem) : allItems;

    // Usar a função helper para processar com metadados
    return processPaginatedResults({
      executeFn,
      items: finalItems,
      itemIndex,
      returnAll: true,
      apiResponse: firstPageResponse,
      pagesProcessed,
    });
  } else {
    // MODO LIMIT: Buscar até o limite especificado, respeitando maxResults por página

    // Converter valores se vierem em português
    const limitNumber = parseNumberValue(limit, 50);
    const maxResultsNumber = parseNumberValue(maxResults, 100);

    // Implementar paginação manual respeitando ambos os limites
    const allItems: T[] = [];
    let hasMorePages = true;
    let firstPageResponse: PaginatedApiResponse | undefined;
    let pagesProcessed = 0;
    let totalCollected = 0;

    while (hasMorePages && totalCollected < limitNumber) {
      // Calcular quantos items buscar nesta requisição
      // Não pode exceder: maxResults configurado, limite restante, ou 500 (máximo da API)
      const remainingItems = limitNumber - totalCollected;
      const itemsToFetch = Math.min(maxResultsNumber, remainingItems, 500);

      qs.max_results = itemsToFetch;

      executeFn.logger.debug(`[Paginação returnAll=false] Requisição ${pagesProcessed + 1}:`, {
        totalCollected,
        limitNumber,
        itemsToFetch,
        qs,
      });

      // Fazer requisição
      const response = await hotmartApiRequestTyped<PaginatedResponse<T>>(
        executeFn,
        'GET',
        apiUrl,
        {},
        qs
      );

      // Capturar primeira página para metadados (sempre)
      if (pagesProcessed === 0 && response) {
        firstPageResponse = response as PaginatedApiResponse;
      }

      // Processar resposta
      if (response && response.items && Array.isArray(response.items)) {
        allItems.push(...response.items);
        totalCollected += response.items.length;

        executeFn.logger.debug(
          `[Paginação returnAll=false] Recebidos ${response.items.length} items, total: ${totalCollected}`
        );
      } else {
        executeFn.logger.debug(`[Paginação returnAll=false] Resposta sem items ou items vazio`);
      }

      pagesProcessed++;

      // Verificar se há mais páginas E se ainda precisamos de mais items
      if (
        response &&
        response.page_info &&
        response.page_info.next_page_token &&
        totalCollected < limitNumber
      ) {
        qs.page_token = response.page_info.next_page_token;

        // Pequeno delay para evitar rate limit
        await new Promise((resolve) => {
          Promise.resolve().then(resolve);
        });
      } else {
        hasMorePages = false;
      }
    }

    // Garantir que não retornamos mais que o limite
    const limitedItems = allItems.slice(0, limitNumber);

    // Aplicar formatação se fornecida
    const finalItems = formatItem ? limitedItems.map(formatItem) : limitedItems;

    executeFn.logger.debug(`[Paginação returnAll=false] Finalizado:`, {
      totalPagesProcessed: pagesProcessed,
      totalItemsCollected: allItems.length,
      itemsReturned: finalItems.length,
      limitNumber,
      maxResultsNumber,
    });

    // Usar a função helper para processar com metadados
    return processPaginatedResults({
      executeFn,
      items: finalItems,
      itemIndex,
      returnAll: false,
      apiResponse: firstPageResponse || { items: finalItems },
      requestedLimit: maxResultsNumber,
      pagesProcessed,
    });
  }
}
