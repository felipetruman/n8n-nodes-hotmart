import type { INodeTypeBaseDescription } from 'n8n-workflow';
import { VersionedNodeType } from 'n8n-workflow';
import { HotmartToolV1 } from './v1/HotmartToolV1.node';

/**
 * HotmartTool - AI Tool version of Hotmart node (n8n AI compatible)
 * 
 * This node follows the official n8n AI Tool pattern.
 * AI Tools must end with "Tool" and use camelCase naming.
 * 
 * This version uses "hotmartTool" to comply with n8n AI Tool standards.
 * 
 * @class HotmartTool
 * @extends {VersionedNodeType}
 * @since 0.7.0
 */
export class HotmartTool extends VersionedNodeType {
  constructor() {
    const baseDescription: INodeTypeBaseDescription = {
      displayName: 'Hotmart Tool',
      name: 'hotmartTool',
      icon: 'file:hotmart.svg',
      group: ['transform'],
      description: 'Query Hotmart API data for AI Agents',
      defaultVersion: 1,
    };

    const nodeVersions = {
      1: new HotmartToolV1(baseDescription),
    };

    super(nodeVersions, baseDescription);
  }
}