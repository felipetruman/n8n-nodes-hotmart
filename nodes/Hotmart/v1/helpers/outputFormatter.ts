import { IExecuteFunctions, INodeExecutionData, IDataObject } from 'n8n-workflow';

/**
 * Interface para metadados da API
 */
export interface ApiMetadata {
  pagination?: {
    results_per_page: number;
    total_results: number;
    items_returned: number;
    total_pages: number;
    has_more: boolean;
    next_page_token?: string;
    status:
      | 'DADOS_COMPLETOS'
      | 'PAGINACAO_EXECUTADA'
      | 'DADOS_PARCIAIS'
      | 'TOTAL_ESTIMADO'
      | 'TOTAL_DESCONHECIDO'
      | 'ERRO_PAGINACAO';
    warning?: string;
    note?: string;
    error?: string;
  };
}

/**
 * Processa os resultados da API e retorna no formato esperado pelo n8n
 * Usa uma abordagem padronizada para garantir que todos os resultados
 * sejam formatados consistentemente.
 *
 * @param this - Contexto de execução do nó
 * @param items - Array de itens retornados pela API Hotmart
 * @param itemIndex - Índice do item atual na execução
 * @param metadata - Metadados opcionais para incluir na resposta
 * @returns Array de objetos INodeExecutionData formatados para o n8n
 */
export function formatOutput<T extends IDataObject = IDataObject>(
  this: IExecuteFunctions,
  items: T[],
  itemIndex: number,
  metadata?: ApiMetadata
): INodeExecutionData[] {
  // Verificar se items é um array válido
  if (!Array.isArray(items)) {
    items = [];
  }

  // Se há metadados, criar item especial como primeiro elemento
  const results: INodeExecutionData[] = [];

  if (metadata) {
    // Adicionar item de metadata como primeiro resultado
    results.push({
      json: {
        metadata: {
          type: 'api_info',
          ...metadata,
        },
      },
      pairedItem: { item: itemIndex },
    });
  }

  // Adicionar os itens de dados
  const dataItems = this.helpers.constructExecutionMetaData(this.helpers.returnJsonArray(items), {
    itemData: { item: itemIndex },
  });

  results.push(...dataItems);

  return results;
}
