import { description } from '../../../../../nodes/Hotmart/v1/actions/subscription/getAll.operation';

describe('subscription/getAll Structure Tests', () => {
  describe('Field Structure Validation', () => {
    it('should not have duplicate field names across levels', () => {
      const fieldNames = new Set<string>();
      const duplicates: string[] = [];
      
      description.forEach(field => {
        // Check top level
        if (fieldNames.has(field.name)) {
          duplicates.push(`Top level duplicate: ${field.name}`);
        }
        fieldNames.add(field.name);
        
        // Check collection options
        if (field.type === 'collection' && field.options) {
          field.options.forEach(option => {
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
      description.forEach(field => {
        expect(field).toHaveProperty('displayName');
        expect(field).toHaveProperty('name');
        expect(field).toHaveProperty('type');
        
        if (field.type === 'options' || field.type === 'multiOptions') {
          expect(field).toHaveProperty('options');
          expect(Array.isArray(field.options)).toBe(true);
        }
      });
    });

    it('should follow 3-level filter pattern for product field', () => {
      const productModeField = description.find((f: any) => f.name === 'productMode');
      
      if (productModeField) {
        expect(productModeField.type).toBe('options');
        expect(productModeField.options).toHaveLength(3);
        expect(productModeField.options.map((o: any) => o.value)).toEqual(['all', 'list', 'manual']);
      }
    });

    it('should have proper conditional display for dependent fields', () => {
      const productIdField = description.find((f: any) => f.name === 'productId');
      const productIdManualField = description.find((f: any) => f.name === 'productIdManual');
      
      if (productIdField) {
        expect(productIdField.displayOptions?.show?.productMode).toEqual(['list']);
      }
      
      if (productIdManualField) {
        expect(productIdManualField.displayOptions?.show?.productMode).toEqual(['manual']);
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
          expect(field.typeOptions?.validationRegex).toBe('^[0-9]+$');
          expect(field.typeOptions?.validationMessage).toContain('números');
        }
      });
    });

    it('should have helpful hints and descriptions', () => {
      description.forEach((field: any) => {
        if (field.displayOptions?.show) {
          // Campos condicionais devem ter hints
          expect(field.description || field.hint).toBeTruthy();
        }
      });
    });
  });
});