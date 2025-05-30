import { IDataObject } from 'n8n-workflow';

/**
 * Interface base para provedores de IA
 */
export interface AIProvider {
  /**
   * Nome do provedor
   */
  name: string;

  /**
   * Inicializa o provedor com as credenciais necessárias
   */
  initialize(credentials: IDataObject): Promise<void>;

  /**
   * Gera uma resposta baseada em um prompt
   */
  generateText(prompt: string, options?: GenerateTextOptions): Promise<string>;

  /**
   * Analisa dados e retorna insights
   */
  analyzeData(data: IDataObject, analysisType: AnalysisType): Promise<AnalysisResult>;

  /**
   * Gera embeddings para texto
   */
  generateEmbeddings(text: string): Promise<number[]>;

  /**
   * Verifica se o provedor está disponível
   */
  isAvailable(): Promise<boolean>;
}

export interface GenerateTextOptions {
  maxTokens?: number;
  temperature?: number;
  model?: string;
  systemPrompt?: string;
}

export enum AnalysisType {
  SALES_TREND = 'sales_trend',
  CHURN_PREDICTION = 'churn_prediction',
  CUSTOMER_SEGMENTATION = 'customer_segmentation',
  SENTIMENT_ANALYSIS = 'sentiment_analysis',
  ANOMALY_DETECTION = 'anomaly_detection'
}

export interface AnalysisResult {
  type: AnalysisType;
  confidence: number;
  insights: string[];
  recommendations: string[];
  data: IDataObject;
  metadata?: IDataObject;
}

/**
 * Classe base abstrata para provedores de IA
 */
export abstract class BaseAIProvider implements AIProvider {
  abstract name: string;
  protected initialized = false;
  protected credentials?: IDataObject;

  async initialize(credentials: IDataObject): Promise<void> {
    this.credentials = credentials;
    await this.validateCredentials();
    this.initialized = true;
  }

  abstract generateText(prompt: string, options?: GenerateTextOptions): Promise<string>;
  abstract analyzeData(data: IDataObject, analysisType: AnalysisType): Promise<AnalysisResult>;
  abstract generateEmbeddings(text: string): Promise<number[]>;

  async isAvailable(): Promise<boolean> {
    return this.initialized;
  }

  protected abstract validateCredentials(): Promise<void>;

  protected ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error(`${this.name} provider não foi inicializado. Chame initialize() primeiro.`);
    }
  }
}