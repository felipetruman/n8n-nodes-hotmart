import type { IExecuteFunctions, INodeExecutionData, INodeProperties, IDataObject } from 'n8n-workflow';
import { hotmartApiRequest } from '../../transport/request';

export const description: INodeProperties[] = [
  {
    displayName: 'Notice',
    name: 'notice',
    type: 'notice',
    default: '',
    description:
      'Esta operação retorna informações detalhadas sobre um evento específico, incluindo dados de organização, localização, datas, lotes de ingressos disponíveis, preços e capacidade. Ideal para exibir detalhes do evento antes da compra ou para integrações com sistemas de gestão de eventos.',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getInfo'],
      },
    },
    typeOptions: {
      noticeType: 'info',
    },
  },
  // === CAMPO COM PADRÃO 3 NÍVEIS (PRIMEIRO NÍVEL) ===
  
  // EVENTO - 3 níveis (sem "Todos" pois é obrigatório)
  {
    displayName: 'Evento',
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
    description: 'Como você deseja identificar o evento?',
    hint: 'Selecione o evento para obter informações detalhadas',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getInfo'],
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
    required: true,
    default: '',
    noDataExpression: false,
    description: 'Selecione o evento para obter informações detalhadas',
    placeholder: 'Escolha um evento...',
    hint: 'Veja detalhes como local, data, lotes de ingressos e capacidade',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getInfo'],
        eventMode: ['list'],
      },
    },
  },
  {
    displayName: 'ID do Evento',
    name: 'eventIdManual',
    type: 'string',
    required: true,
    default: '',
    noDataExpression: false,
    placeholder: '1234567',
    description: 'ID numérico do evento (7 dígitos)',
    hint: 'Use apenas números. Exemplo: 1234567',
    displayOptions: {
      show: {
        resource: ['tickets'],
        operation: ['getInfo'],
        eventMode: ['manual'],
      },
    },
    typeOptions: {
      validationRegex: '^[0-9]+$',
      validationMessage: 'Use apenas números. O ID do evento deve conter apenas dígitos (ex: 1234567)',
    },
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
      // Processar campo com padrão 3 níveis
      const eventMode = this.getNodeParameter('eventMode', i) as string;
      let eventId: string;
      
      if (eventMode === 'list') {
        eventId = this.getNodeParameter('event_id', i) as string;
      } else {
        eventId = this.getNodeParameter('eventIdManual', i) as string;
        if (!eventId || !/^\d+$/.test(eventId)) {
          throw new Error(`ID do evento inválido: "${eventId}". Deve conter apenas números.`);
        }
      }

      const response = await hotmartApiRequest.call(this, 'GET', `/events/api/v1/${eventId}/info`);

      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray([(response as IDataObject) || {}]),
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
