import { PaginationTestBuilder } from '../../builders/PaginationTestBuilder';
import { MetadataAssertionBuilder } from '../../builders/MetadataAssertionBuilder';
import { processPaginatedResults } from '../../../nodes/Hotmart/v1/helpers/paginationMetadata';
import { createMockExecuteFunctions } from '../../helpers/testHelpers';
import { IExecuteFunctions } from 'n8n-workflow';
import { EdgeCaseScenario } from '../../builders/PaginationTestBuilder';

/**
 * Example test file demonstrating how to use the pagination test builders
 */
describe('Pagination Test Builders - Usage Examples', () => {
  let mockThis: IExecuteFunctions;

  beforeEach(() => {
    mockThis = createMockExecuteFunctions();
  });

  describe('Basic Usage', () => {
    it('should create a simple paginated response', () => {
      // Create a response with 3 items and total of 10
      const response = PaginationTestBuilder.createPaginatedResponse({
        items: PaginationTestBuilder.createSampleItems(3),
        totalResults: 10,
        hasNextPage: true,
        nextPageToken: 'page_2'
      });

      // Process the response
      const result = processPaginatedResults({
        executeFn: mockThis,
        items: response.items || [],
        itemIndex: 0,
        returnAll: false,
        apiResponse: response,
        requestedLimit: 50
      });

      // Assert using the assertion builder
      MetadataAssertionBuilder.assertMetadata([result], {
        status: 'DADOS_PARCIAIS',
        totalResults: 10,
        itemsReturned: 3,
        hasMore: true,
        hasWarning: true,
        warningContains: 'Mostrando apenas 3 de 10'
      });
    });
  });

  describe('Multi-page Scenarios', () => {
    it('should simulate a 3-page pagination flow', () => {
      // Create 3 pages with 10 items each (30 total)
      const pages = PaginationTestBuilder.simulateMultiPageScenario({
        itemsPerPage: 10,
        totalItems: 30,
        includeTotal: true
      });

      expect(pages).toHaveLength(3);
      
      // First page
      expect(pages[0].items).toHaveLength(10);
      expect(pages[0].page_info?.next_page_token).toBe('page_2');
      
      // Last page
      expect(pages[2].items).toHaveLength(10);
      expect(pages[2].page_info?.next_page_token).toBeUndefined();
    });
  });

  describe('Edge Cases', () => {
    it('should test all edge cases automatically', () => {
      const edgeCases = PaginationTestBuilder.generateEdgeCases();

      edgeCases.forEach((scenario: EdgeCaseScenario) => {
        // Process each edge case
        const result = processPaginatedResults({
          executeFn: mockThis,
          items: scenario.response.items || [],
          itemIndex: 0,
          returnAll: false,
          apiResponse: scenario.response,
          requestedLimit: 50
        });

        // Assert status
        MetadataAssertionBuilder.assertStatus([result], scenario.expectedStatus);

        // Assert warning if expected
        if (scenario.expectedWarning) {
          const metadata = MetadataAssertionBuilder.getMetadata([result]);
          expect(metadata.pagination.warning).toBe(scenario.expectedWarning);
        }
      });
    });
  });

  describe('Assertion Examples', () => {
    it('should demonstrate different assertion methods', () => {
      const response = PaginationTestBuilder.createPaginatedResponse({
        items: PaginationTestBuilder.createSampleItems(5),
        totalResults: 5
      });

      const result = processPaginatedResults({
        executeFn: mockThis,
        items: response.items || [],
        itemIndex: 0,
        returnAll: false,
        apiResponse: response
      });

      // Basic assertions
      MetadataAssertionBuilder.assertHasMetadata([result]);
      MetadataAssertionBuilder.assertMetadataStructure([result]);
      MetadataAssertionBuilder.assertValidStatus([result]);
      
      // Specific assertions
      MetadataAssertionBuilder.assertStatus([result], 'DADOS_PARCIAIS');
      MetadataAssertionBuilder.assertWarning([result], 'none');
      MetadataAssertionBuilder.assertItemCountMatchesMetadata([result]);
      
      // Combined assertion
      MetadataAssertionBuilder.assertMetadata([result], {
        status: 'DADOS_PARCIAIS',
        totalResults: 5,
        itemsReturned: 5,
        hasMore: false,
        hasWarning: false
      });
    });

    it('should assert pagination was executed', () => {
      const allItems = PaginationTestBuilder.createSampleItems(100);
      
      const result = processPaginatedResults({
        executeFn: mockThis,
        items: allItems,
        itemIndex: 0,
        returnAll: true,
        apiResponse: PaginationTestBuilder.createPaginatedResponse({
          items: allItems.slice(0, 50),
          totalResults: 100,
          resultsPerPage: 50
        }),
        pagesProcessed: 2
      });

      MetadataAssertionBuilder.assertPaginationExecuted([result], 2);
    });
  });

  describe('Error Scenarios', () => {
    it('should test error metadata', () => {
      const errorResponse = {
        items: [],
        page_info: {
          results_per_page: 50
        }
      };

      // Simulate an error scenario
      const result = processPaginatedResults({
        executeFn: mockThis,
        items: [],
        itemIndex: 0,
        returnAll: false,
        apiResponse: errorResponse
      });

      // Custom error assertion would go here
      // This is just an example of the structure
      MetadataAssertionBuilder.assertMetadata([result], {
        status: 'TOTAL_ESTIMADO',
        itemsReturned: 0,
        hasWarning: true
      });
    });
  });
});