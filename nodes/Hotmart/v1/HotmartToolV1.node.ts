import type {
  IExecuteFunctions,
  INodeType,
  INodeTypeDescription,
  INodeTypeBaseDescription,
  INodeExecutionData,
} from 'n8n-workflow';

import { HotmartV1 } from './HotmartV1.node';

/**
 * Hotmart Tool node version 1 implementation for AI Agents
 * @class HotmartToolV1
 * @implements {INodeType}
 * @description Wrapper around HotmartV1 that modifies outputs for AI Tool compatibility
 * @since 0.7.0
 */
export class HotmartToolV1 implements INodeType {
  private hotmartNode: HotmartV1;
  description: INodeTypeDescription;
  methods?: INodeType['methods'];

  constructor(baseDescription: INodeTypeBaseDescription) {
    // Create the base Hotmart node
    this.hotmartNode = new HotmartV1(baseDescription);
    
    // Modify the description for AI Tool compatibility
    this.description = {
      ...this.hotmartNode.description,
      // Override outputs for AI Tool
      inputs: [],
      outputs: ['ai_tool'],
      outputNames: ['Tool Output'],
      usableAsTool: true,
    };

    // Copy methods from the base node
    this.methods = this.hotmartNode.methods;
  }

  // Execute method wraps the output for AI Tool format
  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    // Create a temporary instance to call execute
    const tempNode = new HotmartV1({} as INodeTypeBaseDescription);
    
    // Call the original execute method
    const result = await tempNode.execute.call(this);
    
    // The result is already in the correct format for ai_tool output
    // which expects a single array of INodeExecutionData[]
    return result;
  }
}