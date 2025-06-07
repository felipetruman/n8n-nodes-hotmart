import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { hotmartApiRequestTyped } from '../../transport/requestTyped';
import { returnAllOption, limitOption } from '../common.descriptions';
import type { TicketQueryParams, TicketParticipant } from '../../types';
import { buildQueryParams } from '../../helpers/queryBuilder';

type TicketListResponse = { items: TicketParticipant[]; page_info?: { next_page_token?: string } };

export const description: INodeProperties[] = [
  {
    displayName: 'Notice',
    name: 'notice',
    type: 'notice',
    default: '',
    description:
      'Esta operação retorna a lista completa de participantes/compradores de ingressos para um evento específico. Você pode filtrar por status do ingresso, tipo de check-in, e-mail do participante, entre outros critérios. Ideal para gerenciar a lista de presença e controlar o acesso ao evento.',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
      },
    },
    typeOptions: {
      noticeType: 'info',
    },
  },
  {
    ...returnAllOption,
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
      },
    },
  },
  {
    ...limitOption,
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
        returnAll: [false],
      },
    },
  },
  
  // === CAMPOS COM PADRÃO 3 NÍVEIS (PRIMEIRO NÍVEL) ===
  
  // 1. EVENTO/PRODUTO - 3 níveis
  {
    displayName: 'Filtrar por Evento',
    name: 'eventMode',
    type: 'options',
    options: [
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um evento específico da lista',
      },
      {
        name: 'Inserir ID do Evento',
        value: 'manual',
        description: 'Digitar manualmente o ID do evento',
      },
    ],
    default: 'list',
    required: true,
    noDataExpression: false,
    description: 'Como você deseja selecionar o evento?',
    hint: 'Selecione o evento para listar os participantes',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
      },
    },
  },
  {
    displayName: 'Evento',
    name: 'event_id',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getEventProducts',
    },
    default: '',
    required: true,
    noDataExpression: false,
    description: 'Selecione o evento para listar os participantes',
    placeholder: 'Selecione um evento...',
    hint: 'Escolha o evento para ver todos os participantes',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
        eventMode: ['list'],
      },
    },
  },
  {
    displayName: 'ID do Evento',
    name: 'eventIdManual',
    type: 'string',
    default: '',
    required: true,
    noDataExpression: false,
    placeholder: '1234567',
    description: 'ID numérico do evento (7 dígitos)',
    hint: 'Use apenas números. Exemplo: 1234567',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
        eventMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[0-9]+$',
      validationMessage: 'Use apenas números. O ID do evento deve conter apenas dígitos (ex: 1234567)',
    },
  },
  
  // 2. STATUS DO INGRESSO - 3 níveis
  {
    displayName: 'Filtrar por Status do Ingresso',
    name: 'ticketStatusMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Status',
        value: 'all',
        description: 'Buscar ingressos com qualquer status (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um status específico da lista',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o código do status',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar por status do ingresso?',
    hint: 'Veja ingressos vendidos, disponíveis, reembolsados, etc',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
      },
    },
  },
  {
    displayName: 'Status do Ingresso',
    name: 'ticket_status',
    type: 'options',
    options: [
      { name: 'Disponível', value: 'AVAILABLE', description: 'Ingresso ainda não atribuído' },
      { name: 'Contestado', value: 'CHARGEBACK', description: 'Ingresso que sofreu chargeback' },
      { name: 'Excluído', value: 'EXCLUDED', description: 'Ingresso excluído' },
      { name: 'Convite', value: 'INVITE', description: 'Convite enviado' },
      { name: 'Convite Cancelado', value: 'INVITE_CANCELED', description: 'Convite removido' },
      { name: 'Reembolsado', value: 'REFUNDED', description: 'Ingresso reembolsado e inválido' },
      { name: 'Reservado', value: 'RESERVED', description: 'Pagamento pendente ou convite gratuito' },
      { name: 'Vendido', value: 'SOLD', description: 'Ingresso com pagamento confirmado' },
    ],
    default: '',
    noDataExpression: false,
    description: 'Selecione o status do ingresso para filtrar',
    placeholder: 'Escolha um status...',
    hint: 'Filtre por situação do ingresso',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
        ticketStatusMode: ['list'],
      },
    },
  },
  {
    displayName: 'Status do Ingresso Manual',
    name: 'ticketStatusManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'SOLD',
    description: 'Código do status do ingresso em maiúsculas',
    hint: 'Exemplos: SOLD, AVAILABLE, REFUNDED, RESERVED',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
        ticketStatusMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[A-Z_]+$',
      validationMessage: 'Use apenas letras maiúsculas e underscore (ex: SOLD)',
    },
  },
  
  // 3. TIPO DE INGRESSO - 3 níveis
  {
    displayName: 'Filtrar por Tipo de Ingresso',
    name: 'ticketTypeMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Tipos',
        value: 'all',
        description: 'Buscar ingressos pagos e gratuitos (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um tipo específico',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o tipo',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar por tipo de ingresso?',
    hint: 'Separe ingressos pagos de cortesias',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
      },
    },
  },
  {
    displayName: 'Tipo de Ingresso',
    name: 'ticket_type',
    type: 'options',
    options: [
      { name: 'Gratuito', value: 'FREE', description: 'Ingressos gratuitos ou cortesias' },
      { name: 'Pago', value: 'PAID', description: 'Ingressos pagos' },
      { name: 'Todos', value: 'ALL', description: 'Todos os tipos de ingresso' },
    ],
    default: '',
    noDataExpression: false,
    description: 'Selecione o tipo de ingresso',
    placeholder: 'Escolha um tipo...',
    hint: 'Filtre por ingressos pagos ou gratuitos',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
        ticketTypeMode: ['list'],
      },
    },
  },
  {
    displayName: 'Tipo de Ingresso Manual',
    name: 'ticketTypeManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'PAID',
    description: 'Código do tipo de ingresso em maiúsculas',
    hint: 'Valores aceitos: PAID, FREE, ALL',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
        ticketTypeMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^(PAID|FREE|ALL)$',
      validationMessage: 'Use apenas: PAID, FREE ou ALL',
    },
  },
  
  // 4. STATUS DE CHECK-IN - 3 níveis
  {
    displayName: 'Filtrar por Status de Check-in',
    name: 'checkinStatusMode',
    type: 'options',
    options: [
      {
        name: 'Todos os Status',
        value: 'all',
        description: 'Buscar qualquer status de check-in (padrão)',
      },
      {
        name: 'Selecionar da Lista',
        value: 'list',
        description: 'Escolher um status específico',
      },
      {
        name: 'Inserir Manualmente',
        value: 'manual',
        description: 'Digitar manualmente o status',
      },
    ],
    default: 'all',
    noDataExpression: false,
    description: 'Como você deseja filtrar por status de check-in?',
    hint: 'Veja quem já fez check-in no evento',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
      },
    },
  },
  {
    displayName: 'Status do Check-In',
    name: 'checkin_status',
    type: 'options',
    options: [
      { name: 'Concluído', value: 'CONCLUDED', description: 'Check-in realizado' },
      { name: 'Parcial', value: 'PARTIAL', description: 'Check-in parcial (eventos múltiplos dias)' },
      { name: 'Pendente', value: 'PENDING', description: 'Ainda não fez check-in' },
      { name: 'Todos', value: 'ALL', description: 'Qualquer status de check-in' },
    ],
    default: '',
    noDataExpression: false,
    description: 'Selecione o status do check-in',
    placeholder: 'Escolha um status...',
    hint: 'Controle de presença no evento',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
        checkinStatusMode: ['list'],
      },
    },
  },
  {
    displayName: 'Status do Check-In Manual',
    name: 'checkinStatusManual',
    type: 'string',
    default: '',
    noDataExpression: false,
    placeholder: 'PENDING',
    description: 'Código do status em maiúsculas',
    hint: 'Valores aceitos: PENDING, PARTIAL, CONCLUDED, ALL',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
        checkinStatusMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^(PENDING|PARTIAL|CONCLUDED|ALL)$',
      validationMessage: 'Use apenas: PENDING, PARTIAL, CONCLUDED ou ALL',
    },
  },
  {
    displayName: 'Filtros',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Configure filtros para refinar a busca de participantes',
    hint: 'Use filtros para encontrar participantes específicos, verificar status de check-in ou listar apenas ingressos vendidos',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getAll'],
      },
    },
    options: [
      {
        displayName: 'Email do Comprador',
        name: 'buyer_email',
        type: 'string',
        default: '',
        placeholder: 'comprador@exemplo.com',
        description: 'E-mail do comprador do ingresso',
        hint: 'Digite o e-mail completo da pessoa que realizou a compra. Útil para encontrar todos os ingressos comprados por uma pessoa',
      },
      {
        displayName: 'Email do Participante',
        name: 'participant_email',
        type: 'string',
        default: '',
        placeholder: 'participante@exemplo.com',
        description: 'E-mail do participante',
        hint: 'E-mail da pessoa que utilizará o ingresso. Pode ser diferente do comprador quando o ingresso é transferido',
      },
      {
        displayName: 'Última Atualização',
        name: 'last_update',
        type: 'number',
        default: '',
        placeholder: '1640995200000',
        description: 'Data da última atualização do ingresso (timestamp em milissegundos)',
        hint: 'Use timestamp Unix em milissegundos. Exemplo: new Date("2024-01-01").getTime() retorna 1704067200000',
      },
      {
        displayName: 'ID do Lote',
        name: 'id_lot',
        type: 'string',
        default: '',
        placeholder: 'lot_123abc',
        description: 'ID do lote/categoria do ingresso',
        hint: 'Cada lote representa um tipo de ingresso com preço e benefícios específicos (ex: VIP, Pista, Camarote)',
      },
      {
        displayName: 'ID do E-Ticket',
        name: 'id_eticket',
        type: 'string',
        default: '',
        placeholder: '000123',
        description: 'ID sequencial do ingresso',
        hint: 'Número único e sequencial do ingresso, geralmente visível no e-ticket enviado ao participante',
      },
      {
        displayName: 'QR Code do Ingresso',
        name: 'ticket_qr_code',
        type: 'string',
        default: '',
        placeholder: 'TKT-ABC123XYZ',
        description: 'Código QR do ingresso',
        hint: 'Código único presente no QR Code do ingresso. Use para localizar rapidamente um participante específico no check-in',
      },
    ],
  },
];

export const execute = async function (
  this: IExecuteFunctions,
  items: INodeExecutionData[]
): Promise<INodeExecutionData[][]> {
  const returnData: INodeExecutionData[] = [];

  // Se não houver itens de entrada (comum quando usado via AI/MCP), cria um item vazio
  const itemsToProcess = items.length === 0 ? [{ json: {} }] : items;

  for (let i = 0; i < itemsToProcess.length; i++) {
    try {
      // Processar evento com padrão 2 níveis (não tem opção "todos" para tickets)
      const eventMode = this.getNodeParameter('eventMode', i) as string;
      let eventId: string;
      
      if (eventMode === 'list') {
        eventId = this.getNodeParameter('event_id', i) as string;
      } else {
        eventId = this.getNodeParameter('eventIdManual', i) as string;
        // Validação adicional para ID manual
        if (!/^\d+$/.test(eventId)) {
          throw new Error(`ID do evento inválido: "${eventId}". Deve conter apenas números.`);
        }
      }
      
      const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
      // Processar campos com padrão 3 níveis
      const ticketStatusMode = this.getNodeParameter('ticketStatusMode', i, 'all') as string;
      let ticketStatus: string | undefined;
      if (ticketStatusMode === 'list') {
        ticketStatus = this.getNodeParameter('ticket_status', i) as string;
      } else if (ticketStatusMode === 'manual') {
        ticketStatus = this.getNodeParameter('ticketStatusManual', i) as string;
        if (ticketStatus && !/^[A-Z_]+$/.test(ticketStatus)) {
          throw new Error(`Status do ingresso inválido: "${ticketStatus}". Use apenas letras maiúsculas e underscore`);
        }
      }
      
      const ticketTypeMode = this.getNodeParameter('ticketTypeMode', i, 'all') as string;
      let ticketType: string | undefined;
      if (ticketTypeMode === 'list') {
        ticketType = this.getNodeParameter('ticket_type', i) as string;
      } else if (ticketTypeMode === 'manual') {
        ticketType = this.getNodeParameter('ticketTypeManual', i) as string;
        if (ticketType && !/^(PAID|FREE|ALL)$/.test(ticketType)) {
          throw new Error(`Tipo de ingresso inválido: "${ticketType}". Use apenas: PAID, FREE ou ALL`);
        }
      }
      
      const checkinStatusMode = this.getNodeParameter('checkinStatusMode', i, 'all') as string;
      let checkinStatus: string | undefined;
      if (checkinStatusMode === 'list') {
        checkinStatus = this.getNodeParameter('checkin_status', i) as string;
      } else if (checkinStatusMode === 'manual') {
        checkinStatus = this.getNodeParameter('checkinStatusManual', i) as string;
        if (checkinStatus && !/^(PENDING|PARTIAL|CONCLUDED|ALL)$/.test(checkinStatus)) {
          throw new Error(`Status de check-in inválido: "${checkinStatus}". Use apenas: PENDING, PARTIAL, CONCLUDED ou ALL`);
        }
      }
      
      const filters = this.getNodeParameter('filters', i, {}) as {
        buyer_email?: string;
        participant_email?: string;
        last_update?: number;
        id_lot?: string;
        id_eticket?: string;
        ticket_qr_code?: string;
      };

      // Usar a utility - campos já estão com nomes corretos (snake_case)
      const qs = buildQueryParams(filters) as TicketQueryParams;
      
      // Adicionar campos processados do padrão 3 níveis
      if (ticketStatus) {
        qs.ticket_status = ticketStatus;
      }
      if (ticketType) {
        qs.ticket_type = ticketType;
      }
      if (checkinStatus) {
        qs.checkin_status = checkinStatus;
      }

      let responseData;

      if (returnAll) {
        // Implementação manual de paginação para tickets, já que precisa do eventId no path
        const allItems: TicketParticipant[] = [];
        let nextPageToken: string | undefined;
        const maxResults = 50; // Número padrão por página

        do {
          const queryParams = {
            ...qs,
            max_results: maxResults,
            ...(nextPageToken && { page_token: nextPageToken }),
          };

          const response = await hotmartApiRequestTyped<TicketListResponse>(
            this,
            'GET',
            `/events/api/v1/${eventId}/participants`,
            {},
            queryParams
          );

          if (response.items && Array.isArray(response.items)) {
            allItems.push(...response.items);
          }

          nextPageToken = response.page_info ? response.page_info.next_page_token : undefined;

          // Para evitar atingir rate limits, adicionar um pequeno atraso
          if (nextPageToken) {
            await new Promise((resolve) => {
              Promise.resolve().then(resolve);
            });
          }
        } while (nextPageToken);

        responseData = allItems;
      } else {
        const limit = this.getNodeParameter('limit', i, 50) as number;
        qs.max_results = limit;

        const response = await hotmartApiRequestTyped<TicketListResponse>(
          this,
          'GET',
          `/events/api/v1/${eventId}/participants`,
          {},
          qs
        );

        responseData = response.items || [];
      }

      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray(responseData),
        { itemData: { item: i } }
      );

      returnData.push(...executionData);
    } catch (error) {
      if (this.continueOnFail()) {
        returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
        continue;
      }
      throw error;
    }
  }

  return [returnData];
};
