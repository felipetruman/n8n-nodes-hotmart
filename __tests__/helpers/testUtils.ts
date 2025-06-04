import type { INodeProperties } from 'n8n-workflow';

/**
 * Encontra campos duplicados em diferentes níveis
 */
export function findDuplicateFields(description: INodeProperties[]): string[] {
  const fieldNames = new Set<string>();
  const duplicates: string[] = [];
  
  description.forEach(field => {
    if (fieldNames.has(field.name)) {
      duplicates.push(`Top level duplicate: ${field.name}`);
    }
    fieldNames.add(field.name);
    
    if (field.type === 'collection' && field.options) {
      field.options.forEach(option => {
        if (fieldNames.has(option.name)) {
          duplicates.push(`Collection duplicate: ${option.name}`);
        }
        fieldNames.add(option.name);
      });
    }
  });
  
  return duplicates;
}

/**
 * Valida estrutura de campos
 */
export function validateFieldStructure(description: INodeProperties[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  description.forEach((field, index) => {
    // Validações básicas
    if (!field.displayName) {
      errors.push(`Field at index ${index} missing displayName`);
    }
    if (!field.name) {
      errors.push(`Field at index ${index} missing name`);
    }
    if (!field.type) {
      errors.push(`Field at index ${index} missing type`);
    }
    
    // Validações específicas por tipo
    if ((field.type === 'options' || field.type === 'multiOptions') && !field.options) {
      errors.push(`Field ${field.name} of type ${field.type} missing options`);
    }
    
    // Validação de displayOptions
    if (field.displayOptions?.show) {
      Object.entries(field.displayOptions.show).forEach(([key, value]) => {
        if (!['resource', 'operation'].includes(key)) {
          // Verificar se o campo referenciado existe
          const referencedField = description.find(f => f.name === key);
          if (!referencedField) {
            errors.push(`Field ${field.name} references non-existent field: ${key}`);
          }
        }
      });
    }
  });
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Verificações de padrões UI
 */
export const checkUIPatterns = {
  /**
   * Verifica se segue o padrão de 3 níveis para filtros
   */
  threeLevel: (description: INodeProperties[]): boolean => {
    const modeFields = description.filter(f => f.name.endsWith('Mode'));
    
    return modeFields.every(modeField => {
      if (modeField.type !== 'options') return false;
      if (!modeField.options || modeField.options.length < 2) return false;
      
      // Verificar se tem campos dependentes
      const baseName = modeField.name.replace('Mode', '');
      const dependentFields = description.filter(f => 
        f.name.startsWith(baseName) && f.name !== modeField.name
      );
      
      return dependentFields.length >= 1;
    });
  },
  
  /**
   * Verifica se campos manuais têm validação
   */
  manualFieldValidation: (description: INodeProperties[]): boolean => {
    const manualFields = description.filter(f => f.name.includes('Manual'));
    
    return manualFields.every(field => {
      return field.typeOptions?.validationRegex || field.type === 'boolean';
    });
  }
};

/**
 * Captura detalhes de chamadas de API mockadas
 */
export function captureAPICall(mockFn: jest.Mock): {
  method: string;
  endpoint: string;
  body: any;
  query: any;
} | null {
  if (!mockFn.mock.calls.length) return null;
  
  const [, method, endpoint, body, query] = mockFn.mock.calls[0];
  return { method, endpoint, body, query };
}

/**
 * Cria um contexto de execução mock com valores padrão inteligentes
 */
export function mockExecutionContext(overrides: any = {}) {
  const defaultParams = new Map();
  
  return {
    getNodeParameter: jest.fn((param: string, index: number, defaultValue?: any) => {
      return overrides.parameters?.[param] ?? defaultParams.get(param) ?? defaultValue;
    }),
    getNode: jest.fn().mockReturnValue({ name: 'Hotmart' }),
    continueOnFail: jest.fn().mockReturnValue(false),
    helpers: {
      constructExecutionMetaData: jest.fn().mockImplementation(items => items),
      returnJsonArray: jest.fn().mockImplementation(data => 
        Array.isArray(data) ? data.map(item => ({ json: item })) : [{ json: data }]
      )
    },
    logger: {
      debug: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn()
    },
    ...overrides
  };
}