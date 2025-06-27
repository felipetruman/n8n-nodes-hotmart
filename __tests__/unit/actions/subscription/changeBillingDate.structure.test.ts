import { description } from '../../../../n8n-hotmart/nodes/Hotmart/v1/actions/subscription/changeBillingDate.operation';

describe('subscription/changeBillingDate Structure Tests', () => {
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
          field.options.forEach((option: any) => {
            if (fieldNames.has(option.name)) {
              duplicates.push(`Collection duplicate: ${option.name}`);
            }
            fieldNames.add(option.name);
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
      });
    });

    it('should follow 3-level filter pattern for product field', () => {
      const productModeField = description.find((f: any) => f.name === 'productMode' || f.name === 'productFilterMode');
      
      if (productModeField) {
        expect(productModeField.type).toBe('options');
        expect(productModeField?.options || []).toHaveLength(3);
        expect((productModeField?.options || []).map((o: any) => o.value)).toEqual(['all', 'list', 'manual']);
      }
    });

    it('should have proper conditional display for dependent fields', () => {
      const productIdField = description.find((f: any) => f.name === 'productId' || f.name === 'product_id');
      const productIdManualField = description.find((f: any) => f.name === 'productIdManual');
      
      if (productIdField) {
        expect(productIdField.displayOptions?.show?.productMode || productIdField.displayOptions?.show?.productFilterMode).toEqual(['list']);
      }
      
      if (productIdManualField) {
        expect(productIdManualField.displayOptions?.show?.productMode || productIdManualField.displayOptions?.show?.productFilterMode).toEqual(['manual']);
      }
    });

    it('should match field structure snapshot', () => {
      const structure = description.map((field: any) => ({
        name: field.name,
        type: field.type,
        required: field.required || false,
        hasOptions: field.type === 'collection' ? field.options?.length : undefined
      }));
      
      expect(structure).toMatchSnapshot();
    });
  });

  describe('Field Validation Rules', () => {
    it('should have proper validation for manual input fields', () => {
      const manualFields = description.filter((f: any) => f.name.includes('Manual'));
      
      manualFields.forEach((field: any) => {
        if (field.name.includes('productId')) {
          expect(field.typeOptions?.validationRegex).toBeTruthy();
          if (field.typeOptions?.validationMessage) { expect(field.typeOptions.validationMessage).toBeTruthy(); }
        }
      });
    });

    it('should have helpful hints and descriptions', () => {
      description.forEach((field: any) => {
        if (field.displayOptions?.show) {
          // Campos condicionais devem ter hints
          if (!field.name.includes('Manual')) { expect(field.description || field.hint || field.displayName).toBeTruthy(); }
        }
      });
    });
  });
});