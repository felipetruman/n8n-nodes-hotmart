import { ICredentialType, INodeProperties, ICredentialTestRequest } from 'n8n-workflow';

export class HotmartOAuth2Api implements ICredentialType {
  name = 'hotmartOAuth2Api';
  displayName = 'Hotmart OAuth2 API';
  description = 'Conecte-se à API da Hotmart usando OAuth2 com credenciais de cliente';
  documentationUrl = 'https://developers.hotmart.com/docs/pt-BR/start/app-auth';
  extends = ['oAuth2Api'];

  properties: INodeProperties[] = [
    {
      displayName: 'Grant Type',
      name: 'grantType',
      type: 'hidden',
      default: 'clientCredentials',
    },
    {
      displayName: 'Ambiente',
      name: 'environment',
      type: 'options',
      options: [
        {
          name: 'Produção',
          value: 'production',
          description: 'Ambiente de produção com dados reais',
        },
        {
          name: 'Sandbox (Testes)',
          value: 'sandbox',
          description: 'Ambiente de testes para desenvolvimento',
        },
      ],
      default: 'production',
      description: 'Escolha o ambiente da API Hotmart',
      hint: 'Use Sandbox para testes e Produção para dados reais',
    },
    {
      displayName: 'Access Token URL',
      name: 'accessTokenUrl',
      type: 'hidden',
      default: 'https://api-sec-vlc.hotmart.com/security/oauth/token',
      required: true,
    },
    {
      displayName: 'ID do Cliente',
      name: 'clientId',
      type: 'string',
      default: '',
      required: true,
      placeholder: 'Seu Client ID da Hotmart',
      description: 'O ID do cliente fornecido pela Hotmart',
      hint: 'Encontre em: Hotmart > Ferramentas > API',
    },
    {
      displayName: 'Chave Secreta',
      name: 'clientSecret',
      type: 'string',
      typeOptions: {
        password: true,
      },
      default: '',
      required: true,
      placeholder: 'Sua chave secreta da Hotmart',
      description: 'A chave secreta fornecida pela Hotmart',
      hint: 'Mantenha esta chave segura e nunca a compartilhe',
    },
    {
      displayName: 'Scope',
      name: 'scope',
      type: 'hidden',
      default: 'read write',
    },
    {
      displayName: 'Authentication',
      name: 'authentication',
      type: 'hidden',
      default: 'header',
    },
    {
      displayName: 'Ignore SSL Issues',
      name: 'ignoreSSLIssues',
      type: 'hidden',
      default: false,
    },
  ];

  test: ICredentialTestRequest = {
    request: {
      baseURL:
        '={{$credentials.environment === "production" ? "https://developers.hotmart.com" : "https://sandbox.hotmart.com"}}',
      url: '/payments/api/v1/sales/history?max_results=1',
      method: 'GET',
    },
  };
}
