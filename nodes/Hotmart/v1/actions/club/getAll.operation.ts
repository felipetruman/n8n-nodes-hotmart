import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';
import { returnAllOption, limitOption, maxResultsOption } from '../common.descriptions';
import type { ClubQueryParams, ClubStudent } from '../../types';
import { buildQueryParams } from '../../helpers/queryBuilder';
import { handlePagination } from '../../helpers/paginationHandler';

export const description: INodeProperties[] = [
  {
    ...returnAllOption,
    description:
      'Se deseja buscar todos os alunos ou limitar os resultados. A API retorna até 500 alunos por página.',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getAll'],
      },
    },
  },
  {
    ...limitOption,
    description: 'Quantos alunos retornar por execução. Máximo: 500 por página.',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getAll'],
        returnAll: [false],
      },
    },
  },
  {
    ...maxResultsOption,
    default: 100,
    description:
      'Configure o número máximo de itens a retornar por página ao paginar. Valor máximo: 500',
    typeOptions: {
      minValue: 1,
      maxValue: 500,
    },
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getAll'],
        returnAll: [false],
      },
    },
  },
  {
    displayName: 'Subdomínio',
    name: 'subdomain',
    type: 'string',
    default: '',
    required: true,
    noDataExpression: false,
    placeholder: 'minha-area-de-membros',
    description:
      'Subdomínio da área de membros. Ex: Se sua área é "minha-area.club.hotmart.com", use apenas "minha-area"',
    hint: 'Digite apenas o subdomínio, sem ".club.hotmart.com"',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getAll'],
      },
    },
    typeOptions: {
      validationRegex: '^[a-z0-9-]+$',
      validationMessage: 'Use apenas letras minúsculas, números e hífens (ex: minha-area-membros)',
    },
  },
  {
    displayName: 'Filtros',
    name: 'filters',
    type: 'collection',
    placeholder: 'Adicionar Filtro',
    default: {},
    description: 'Filtros opcionais para refinar a busca de alunos',
    displayOptions: {
      show: {
        resource: ['club'],
        operation: ['getAll'],
      },
    },
    options: [
      {
        displayName: 'E-mail do Aluno',
        name: 'email',
        type: 'string',
        default: '',
        placeholder: 'aluno@email.com',
        hint: 'Busca exata por e-mail. Use para encontrar um aluno específico',
        description: 'E-mail completo do aluno para busca específica',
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
      const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;

      // Obter subdomínio
      const subdomain = this.getNodeParameter('subdomain', i) as string;

      // Validação obrigatória do subdomain
      if (!subdomain || subdomain.trim() === '') {
        throw new Error(
          'Subdomínio é obrigatório para operações de Club. Informe o subdomínio da sua área de membros.'
        );
      }

      const filters = this.getNodeParameter('filters', i, {}) as {
        email?: string;
      };

      // Usar a utility para filtros e adicionar subdomain depois
      const filterParams = buildQueryParams(filters);
      const qs: ClubQueryParams = { subdomain, ...filterParams };

      // Usar a função genérica de paginação
      const limit = this.getNodeParameter('limit', i, 50) as number | string;
      const maxResults = this.getNodeParameter('maxResults', i, 100) as number | string;

      const executionData = await handlePagination<ClubStudent>({
        executeFn: this,
        itemIndex: i,
        apiUrl: '/club/api/v1/users',
        queryParams: qs,
        returnAll,
        limit,
        maxResults,
      });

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
