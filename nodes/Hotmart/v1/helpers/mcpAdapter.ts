/**
 * MCP Adapter for Hotmart nodes
 * Converte parâmetros do MCP para o formato esperado pelo n8n
 */

interface MCPSubscriptionParams {
  Retornar_Todos_os_Resultados: boolean;
  ID_do_Produto?: string;
  Status_da_Assinatura?: string;
  Nome_do_Plano?: string;
  ID_do_Plano?: string;
  Data_de_In_cio_da_Assinatura?: string;
  Data_Final_da_Assinatura?: string;
  C_digo_do_Assinante?: string;
  'E-mail_do_Assinante'?: string;
  C_digo_da_Transa__o?: string;
  Per_odo_de_Teste?: boolean;
  Data_Inicial_de_Cancelamento?: string;
  Data_Final_de_Cancelamento?: string;
  Data_da_Pr_xima_Cobran_a?: string;
  Data_Final_da_Pr_xima_Cobran_a?: string;
}

export function adaptMCPToN8nParameters(mcpParams: MCPSubscriptionParams): Record<string, string | boolean | string[] | number | Record<string, string | boolean>> {
  const n8nParams: Record<string, string | boolean | string[] | number | Record<string, string | boolean>> = {
    resource: 'subscription',
    operation: 'getAll',
    returnAll: mcpParams.Retornar_Todos_os_Resultados,
    filters: {},
  };

  // Determinar productMode baseado no ID_do_Produto
  if (mcpParams.ID_do_Produto) {
    n8nParams.productMode = 'manual';
    n8nParams.productIdManual = mcpParams.ID_do_Produto;
  } else {
    n8nParams.productMode = 'all';
  }

  // Determinar statusMode baseado no Status_da_Assinatura
  if (mcpParams.Status_da_Assinatura) {
    n8nParams.statusMode = 'specific';
    // Converter string separada por vírgula em array
    n8nParams.status = mcpParams.Status_da_Assinatura.split(',').map(s => s.trim());
  } else {
    n8nParams.statusMode = 'all';
  }

  // Adicionar filtros se existirem
  const filters = n8nParams.filters as Record<string, string | boolean>;
  
  if (mcpParams.Nome_do_Plano) {
    filters.plan = mcpParams.Nome_do_Plano;
  }

  if (mcpParams.ID_do_Plano) {
    filters.planId = mcpParams.ID_do_Plano;
  }

  if (mcpParams.Data_de_In_cio_da_Assinatura) {
    filters.accessionDate = mcpParams.Data_de_In_cio_da_Assinatura;
  }

  if (mcpParams.Data_Final_da_Assinatura) {
    filters.endAccessionDate = mcpParams.Data_Final_da_Assinatura;
  }

  if (mcpParams.C_digo_do_Assinante) {
    filters.subscriberCode = mcpParams.C_digo_do_Assinante;
  }

  if (mcpParams['E-mail_do_Assinante']) {
    filters.subscriberEmail = mcpParams['E-mail_do_Assinante'];
  }

  if (mcpParams.C_digo_da_Transa__o) {
    filters.transaction = mcpParams.C_digo_da_Transa__o;
  }

  if (mcpParams.Per_odo_de_Teste !== undefined) {
    filters.trial = mcpParams.Per_odo_de_Teste;
  }

  if (mcpParams.Data_Inicial_de_Cancelamento) {
    filters.cancelationDate = mcpParams.Data_Inicial_de_Cancelamento;
  }

  if (mcpParams.Data_Final_de_Cancelamento) {
    filters.endCancelationDate = mcpParams.Data_Final_de_Cancelamento;
  }

  if (mcpParams.Data_da_Pr_xima_Cobran_a) {
    filters.dateNextCharge = mcpParams.Data_da_Pr_xima_Cobran_a;
  }

  if (mcpParams.Data_Final_da_Pr_xima_Cobran_a) {
    filters.endDateNextCharge = mcpParams.Data_Final_da_Pr_xima_Cobran_a;
  }

  // Se returnAll for false, definir limite padrão
  if (!n8nParams.returnAll) {
    n8nParams.limit = 50; // padrão
  }

  return n8nParams;
}

/**
 * Detecta se os parâmetros vieram do MCP
 */
export function isMCPRequest(params: unknown): boolean {
  const obj = params as Record<string, unknown>;
  return (
    'Retornar_Todos_os_Resultados' in obj ||
    'Status_da_Assinatura' in obj ||
    'ID_do_Produto' in obj ||
    'E-mail_do_Assinante' in obj
  );
}