/**
 * Date utility functions for Hotmart API integration
 * @module dateUtils
 * @description Provides functions to handle date conversions between different formats
 * used by Hotmart API and n8n
 */

/**
 * Converts a date string or timestamp to Unix timestamp in milliseconds
 * @param {string | number | Date} date - Date to convert. Can be ISO string, date string, timestamp or Date object
 * @returns {number | undefined} Unix timestamp in milliseconds or undefined if invalid
 * @description Handles various date formats and ensures timezone consistency.
 * If no timezone is specified in string dates, assumes UTC.
 * @example
 * // Convert ISO date string
 * convertToTimestamp('2024-01-01T00:00:00Z') // Returns: 1704067200000
 *
 * @example
 * // Convert date without timezone (assumes UTC)
 * convertToTimestamp('2024-01-01 00:00:00') // Returns: 1704067200000
 *
 * @example
 * // Pass through existing timestamp
 * convertToTimestamp(1704067200000) // Returns: 1704067200000
 * 
 * @example
 * // Convert Date object
 * convertToTimestamp(new Date('2024-01-01')) // Returns: 1704067200000
 */
export function convertToTimestamp(date: string | number | Date | undefined | null): number | undefined {
  if (date === null || date === undefined || date === '') return undefined;
  
  // Se já é número, retorna direto (incluindo 0 que é um timestamp válido)
  if (typeof date === 'number') return date;
  
  // Se é Date object, converte para milliseconds
  if (date instanceof Date) return date.getTime();
  
  // Se é string, faz parsing inteligente
  if (typeof date === 'string') {
    // Verifica se tem indicador de timezone
    const hasTimezone = /[zZ]|[+-]\d{2}:\d{2}$/.test(date);
    
    // Se não tem timezone e parece uma data ISO, adiciona Z para forçar UTC
    if (!hasTimezone && /\d{4}-\d{2}-\d{2}/.test(date)) {
      const dateWithTz = date.replace(' ', 'T') + 'Z';
      const timestamp = Date.parse(dateWithTz);
      if (!isNaN(timestamp)) return timestamp;
    }
    
    // Tenta converter diretamente
    let timestamp = Date.parse(date);
    
    // Se ainda falhou, tenta formatos brasileiros
    if (isNaN(timestamp) && /^\d{2}\/\d{2}\/\d{4}/.test(date)) {
      const [day, month, year] = date.split('/');
      timestamp = Date.parse(`${year}-${month}-${day}T00:00:00Z`);
    }
    
    return isNaN(timestamp) ? undefined : timestamp;
  }
  
  return undefined;
}

/**
 * Lista de campos de data que exigem conversão para milliseconds
 * Baseado em testes extensivos da API Hotmart
 */
const DATE_FIELDS_REQUIRE_MILLISECONDS = [
  // Sales - TODOS os campos EXIGEM milliseconds
  'start_date', 'end_date',
  
  // Subscriptions - Campos que funcionam APENAS com milliseconds
  'accession_date', 'end_accession_date',
  'cancelation_date', 'end_cancelation_date', 
  'transaction_date', 'end_transaction_date',
  
  // Coupons
  'activation_date', 'expiration_date',
  
  // Outros campos gerais
  'last_update'
];

/**
 * Lista de campos de data QUEBRADOS na API Hotmart
 * Estes campos sempre retornam erro 400, independente do formato
 */
const DATE_FIELDS_BROKEN = [
  // Subscriptions - Campos que NÃO aceitam NENHUM formato
  'date_created', 'date_modified',
  'accession_date_begin', 'accession_date_end',
  
  // Club - TODOS os campos de data estão quebrados
  'date_created_begin', 'date_created_end',
  'date_updated_begin', 'date_updated_end'
];

/**
 * Endpoints que aceitam QUALQUER formato de data
 * Não precisam de conversão
 */
const FLEXIBLE_DATE_ENDPOINTS = [
  'tickets',
  'events'
];

/**
 * Processa parâmetros de query convertendo campos de data para timestamps
 * @param {Record<string, any>} params - Parâmetros a processar
 * @param {string} [endpoint] - Nome do endpoint (opcional) para tratamento especial
 * @returns {Record<string, any>} Parâmetros com datas convertidas
 * @description Identifica automaticamente campos de data pelos nomes e converte para milliseconds
 * quando necessário. Remove campos quebrados e pula conversão para endpoints flexíveis.
 * 
 * @example
 * // Para endpoints de Sales (sempre converte)
 * processDateParameters({ start_date: '2024-01-01' }, 'sales')
 * // Returns: { start_date: 1704067200000 }
 * 
 * @example
 * // Para endpoints de Tickets (mantém formato original)
 * processDateParameters({ start_date: '2024-01-01' }, 'tickets')
 * // Returns: { start_date: '2024-01-01' }
 * 
 * @example
 * // Remove campos quebrados
 * processDateParameters({ date_created: '2024-01-01', name: 'Test' })
 * // Returns: { name: 'Test' } (date_created removido)
 */
export function processDateParameters(params: Record<string, unknown>, endpoint?: string): Record<string, unknown> {
  const processed = { ...params };
  
  // 1. Remover campos quebrados que sempre causam erro
  DATE_FIELDS_BROKEN.forEach(field => {
    if (field in processed) {
      // Campo removido - API Hotmart não aceita este campo de data
      delete processed[field];
    }
  });
  
  // 2. Se é endpoint flexível (Tickets/Events), não converter datas
  if (endpoint && FLEXIBLE_DATE_ENDPOINTS.some(flex => endpoint.includes(flex))) {
    // Endpoint aceita qualquer formato de data - conversão ignorada
    return processed;
  }
  
  // 3. Converter campos que EXIGEM milliseconds
  DATE_FIELDS_REQUIRE_MILLISECONDS.forEach(field => {
    if (field in processed && processed[field]) {
      const converted = convertToTimestamp(processed[field] as string | number | Date);
      
      if (converted !== undefined) {
        processed[field] = converted;
        // Campo convertido com sucesso
      } else {
        // Campo com valor inválido será removido
        delete processed[field];
      }
    }
  });
  
  return processed;
}
