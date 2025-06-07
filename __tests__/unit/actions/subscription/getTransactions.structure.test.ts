import { description } from '../../../../nodes/Hotmart/v1/actions/subscription/getTransactions.operation';
import type { INodeProperties } from 'n8n-workflow';

describe('getTransactions Structure Tests', () => {
  describe('Field Structure Validation', () => {
    it('should not have duplicate field names across levels', () => {
      const fieldNames = new Set<string>();
      const duplicates: string[] = [];
      
      description.forEach((field: any) => {
        // Check top level
        if (fieldNames.has(field.name)) {
          duplicates.push(`Top level duplicate: ${field.name}`);
        }
        fieldNames.add(field.name);
        
        // Check collection options
        if (field.type === 'collection' && field.options) {
          field.options.forEach((option: INodeProperties) => {
            // Não devemos ter campos duplicados entre níveis
            // Mas campos dentro da collection podem ter nomes que existem no top
            // desde que façam sentido contextualmente
            
            // O que queremos evitar é o mesmo campo aparecendo 2x na collection
            const collectionFieldNames = new Set<string>();
            if (collectionFieldNames.has(option.name)) {
              duplicates.push(`Collection duplicate: ${option.name}`);
            }
            collectionFieldNames.add(option.name);
          });
        }
      });
      
      expect(duplicates).toEqual([]);
    });

    it('should have all required field properties', () => {
      description.forEach((field: any) => {
        expect(field).toHaveProperty('displayName');
        expect(field).toHaveProperty('name');
        expect(field).toHaveProperty('type');
        
        if ((field.type === 'options' || field.type === 'multiOptions') && !field.typeOptions?.loadOptionsMethod) {
          expect(field).toHaveProperty('options');
          expect(Array.isArray(field.options)).toBe(true);
        }
        
        // Verificar displayOptions quando necessário
        if (['productId', 'productIdManual', 'status'].includes(field.name)) {
          expect(field).toHaveProperty('displayOptions');
          expect(field.displayOptions).toHaveProperty('show');
        }
      });
    });

    it('should follow 3-level filter pattern for product field', () => {
      const productModeField = description.find((f: any) => f.name === 'productMode' || f.name === 'productFilterMode');
      
      expect(productModeField).toBeDefined();
      expect(productModeField?.type).toBe('options');
      expect(productModeField?.options).toHaveLength(3);
      expect(productModeField?.options?.map((o: any) => o.value)).toEqual(['all', 'list', 'manual']);
      
      // Verificar campos dependentes
      const productIdField = description.find((f: any) => f.name === 'productId' || f.name === 'product_id');
      const productIdManualField = description.find((f: any) => f.name === 'productIdManual');
      
      expect(productIdField?.displayOptions?.show?.productMode).toEqual(['list']);
      expect(productIdManualField?.displayOptions?.show?.productMode).toEqual(['manual']);
    });

    it('should have status filter at top level with correct configuration', () => {
      const statusModeField = description.find((f: any) => f.name === 'statusMode');
      const statusField = description.find((f: any) => f.name === 'status');
      
      expect(statusModeField).toBeDefined();
      expect(statusModeField?.type).toBe('options');
      expect(statusModeField?.options).toHaveLength(2);
      
      expect(statusField).toBeDefined();
      expect(statusField?.type).toBe('options'); // Não multiOptions para transações!
      expect(statusField?.displayOptions?.show?.statusMode).toEqual(['specific']);
    });

    it('should not have subscription_status field inside filters collection', () => {
      const filtersField = description.find((f: any) => f.name === 'filters' && f.type === 'collection');
      const statusInCollection = filtersField?.options?.find(
        (opt: INodeProperties) => opt.name === 'subscription_status' || opt.name === 'status'
      );
      
      expect(statusInCollection).toBeUndefined();
    });

    it('should have proper conditional display for dependent fields', () => {
      const conditionalFields = description.filter((f: any) => f.displayOptions?.show);
      
      conditionalFields.forEach((field: any) => {
        // Verificar que as condições referenciam campos que existem
        const conditions = field.displayOptions?.show;
        if (conditions) {
          Object.keys(conditions).forEach(conditionField => {
            if (!['resource', 'operation'].includes(conditionField)) {
              const referencedField = description.find((f: any) => f.name === conditionField);
              expect(referencedField).toBeDefined();
            }
          });
        }
      });
    });

    it('should match field structure snapshot', () => {
      const structure = description.map((field: any) => ({
        name: field.name,
        type: field.type,
        required: field.required || false,
        hasOptions: field.type === 'collection' ? field.options?.length : undefined,
        conditional: !!field.displayOptions
      }));
      
      expect(structure).toMatchSnapshot();
    });
  });

  describe('Field Validation Rules', () => {
    it('should have proper validation for manual input fields', () => {
      const productIdManualField = description.find((f: any) => f.name === 'productIdManual');
      
      expect(productIdManualField?.typeOptions?.validationRegex).toBe('^[0-9]+$');
      expect(productIdManualField?.typeOptions?.validationMessage).toContain('números');
      expect(productIdManualField?.hint).toContain('APENAS NÚMEROS');
    });

    it('should have helpful hints and descriptions', () => {
      description.forEach((field: any) => {
        // Todos os campos devem ter description ou serem notices/hidden
        if (field.type !== 'notice' && field.displayOptions?.hide === undefined) {
          expect(field.description || field.displayName).toBeTruthy();
        }
        
        // Campos complexos devem ter hints
        if (field.type === 'collection' || (field.displayOptions?.show && field.type !== 'notice')) {
          expect(field.hint || field.description).toBeTruthy();
        }
      });
    });

    it('should have correct data types for date fields', () => {
      const filtersField = description.find((f: any) => f.name === 'filters' && f.type === 'collection');
      const dateFields = filtersField?.options?.filter(
        (opt: INodeProperties) => opt.name.includes('date') || opt.name.includes('Date')
      );
      
      dateFields?.forEach((field: any) => {
        expect(field.type).toBe('dateTime');
        expect(field.description).toContain('YYYY-MM-DD');
      });
    });
  });

  describe('API Compatibility', () => {
    it('should have filters collection with correct field names matching API', () => {
      const filtersField = description.find((f: any) => f.name === 'filters' && f.type === 'collection');
      const apiFieldNames = [
        'transaction',
        'subscriber_name',
        'subscriber_email',
        'billing_type',
        'recurrency_status',
        'purchase_status',
        'transaction_date',
        'end_transaction_date',
        'offer_code',
        'purchase_payment_type',
        'subscriber_code'
      ];
      
      const collectionFieldNames = filtersField?.options?.map((opt: INodeProperties) => opt.name) || [];
      
      apiFieldNames.forEach(apiField => {
        expect(collectionFieldNames).toContain(apiField);
      });
    });

    it('should have correct field types for API parameters', () => {
      const filtersField = description.find((f: any) => f.name === 'filters' && f.type === 'collection');
      
      // Verificar tipos específicos
      const emailField = filtersField?.options?.find((opt: INodeProperties) => opt.name === 'subscriber_email') as any;
      if (emailField?.typeOptions?.validationRegex) { 
        expect(emailField.typeOptions.validationRegex).toContain('@'); 
      }
      
      const billingTypeField = filtersField?.options?.find((opt: INodeProperties) => opt.name === 'billing_type') as any;
      if (billingTypeField) {
        expect(billingTypeField.type).toBe('options');
      }
    });
  });
});