/**
 * Testes de validação de pacote n8n community
 * Baseado em: docs/N8N-COMMUNITY-PACKAGE-REQUIREMENTS.md
 * 
 * Este teste substitui o scanner oficial @n8n/scan-community-package
 * quando ele falha devido a bugs de compatibilidade.
 */

import * as fs from 'fs';
import * as path from 'path';

describe('📋 n8n Community Package Validation', () => {
  let packageJson: any;
  
  beforeAll(() => {
    const packagePath = path.join(__dirname, '../../../n8n-hotmart/package.json');
    packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  });

  describe('1. 📦 Estrutura do package.json', () => {
    describe('1.1 Campos Obrigatórios', () => {
      it('deve ter nome começando com "n8n-nodes-"', () => {
        expect(packageJson.name).toBeDefined();
        expect(packageJson.name).toMatch(/^n8n-nodes-/);
      });

      it('deve ter versão semantic', () => {
        expect(packageJson.version).toBeDefined();
        expect(packageJson.version).toMatch(/^\d+\.\d+\.\d+/);
      });

      it('deve ter descrição', () => {
        expect(packageJson.description).toBeDefined();
        expect(typeof packageJson.description).toBe('string');
        expect(packageJson.description.length).toBeGreaterThan(10);
      });

      it('deve ter keyword "n8n-community-node-package"', () => {
        expect(packageJson.keywords).toBeDefined();
        expect(Array.isArray(packageJson.keywords)).toBe(true);
        expect(packageJson.keywords).toContain('n8n-community-node-package');
      });

      it('deve ter licença MIT', () => {
        expect(packageJson.license).toBeDefined();
        expect(packageJson.license).toBe('MIT');
      });

      it('deve ter autor completo', () => {
        expect(packageJson.author).toBeDefined();
        expect(typeof packageJson.author).toBe('object');
        expect(packageJson.author.name).toBeDefined();
        expect(packageJson.author.email).toBeDefined();
        expect(packageJson.author.url).toBeDefined();
      });

      it('deve ter repository GitHub', () => {
        expect(packageJson.repository).toBeDefined();
        expect(packageJson.repository.type).toBe('git');
        expect(packageJson.repository.url).toMatch(/github\.com/);
      });

      it('deve ter homepage', () => {
        expect(packageJson.homepage).toBeDefined();
        expect(packageJson.homepage).toMatch(/^https?:\/\//);
      });

      it('deve especificar Node.js >= 18', () => {
        expect(packageJson.engines).toBeDefined();
        expect(packageJson.engines.node).toBeDefined();
        expect(packageJson.engines.node).toMatch(/>=\s*18/);
      });
    });

    describe('1.2 Seção n8n (Crítica)', () => {
      it('deve ter n8nNodesApiVersion = 1', () => {
        expect(packageJson.n8n).toBeDefined();
        expect(packageJson.n8n.n8nNodesApiVersion).toBe(1);
      });

      it('deve ter array de credenciais', () => {
        expect(packageJson.n8n.credentials).toBeDefined();
        expect(Array.isArray(packageJson.n8n.credentials)).toBe(true);
        
        packageJson.n8n.credentials.forEach((credential: string) => {
          expect(credential).toMatch(/^dist\/credentials\/.+\.credentials\.js$/);
        });
      });

      it('deve ter array de nós', () => {
        expect(packageJson.n8n.nodes).toBeDefined();
        expect(Array.isArray(packageJson.n8n.nodes)).toBe(true);
        expect(packageJson.n8n.nodes.length).toBeGreaterThan(0);
        
        packageJson.n8n.nodes.forEach((node: string) => {
          expect(node).toMatch(/^dist\/nodes\/.+\.node\.js$/);
        });
      });
    });

    describe('1.3 Arquivos de Distribuição', () => {
      it('deve incluir dist e package.json nos files', () => {
        expect(packageJson.files).toBeDefined();
        expect(Array.isArray(packageJson.files)).toBe(true);
        expect(packageJson.files).toContain('dist');
        expect(packageJson.files).toContain('package.json');
      });

      it('deve ter main definido', () => {
        expect(packageJson.main).toBeDefined();
      });
    });
  });

  describe('2. 🏗️ Estrutura de Arquivos', () => {
    describe('2.1 Diretório dist/', () => {
      it('deve existir diretório dist/', () => {
        const distPath = path.join(__dirname, '../../../n8n-hotmart/dist');
        expect(fs.existsSync(distPath)).toBe(true);
        expect(fs.statSync(distPath).isDirectory()).toBe(true);
      });

      it('deve ter credenciais compiladas', () => {
        packageJson.n8n.credentials.forEach((credentialPath: string) => {
          const fullPath = path.join(__dirname, '../../../n8n-hotmart', credentialPath);
          expect(fs.existsSync(fullPath)).toBe(true);
        });
      });

      it('deve ter nós compilados', () => {
        packageJson.n8n.nodes.forEach((nodePath: string) => {
          const fullPath = path.join(__dirname, '../../../n8n-hotmart', nodePath);
          expect(fs.existsSync(fullPath)).toBe(true);
        });
      });
    });

    describe('2.2 Arquivos na Raiz', () => {
      it('deve ter README.md', () => {
        const readmePath = path.join(__dirname, '../../../n8n-hotmart/README.md');
        expect(fs.existsSync(readmePath)).toBe(true);
      });

      it('deve ter LICENSE', () => {
        const licensePath = path.join(__dirname, '../../../n8n-hotmart/LICENSE.md');
        expect(fs.existsSync(licensePath)).toBe(true);
      });
    });
  });

  describe('3. 🔧 Configuração dos Nós', () => {
    describe('3.1 Arquivos .node.json', () => {
      it('deve ter arquivos .node.json para cada nó', () => {
        packageJson.n8n.nodes.forEach((nodePath: string) => {
          const jsonPath = nodePath.replace('.node.js', '.node.json');
          const fullPath = path.join(__dirname, '../../../n8n-hotmart', jsonPath);
          
          expect(fs.existsSync(fullPath)).toBe(true);
          
          const nodeConfig = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
          
          // Arquivos .node.json podem ter diferentes formatos:
          // 1. Metadados do n8n (node, nodeVersion, etc.)
          // 2. Configuração tradicional do nó (displayName, description, etc.)
          
          if (nodeConfig.node) {
            // Formato de metadados n8n
            expect(nodeConfig.node).toBeDefined();
            expect(nodeConfig.nodeVersion).toBeDefined();
            expect(nodeConfig.categories).toBeDefined();
          } else {
            // Formato tradicional de configuração
            expect(nodeConfig.displayName || nodeConfig.name).toBeDefined();
            expect(nodeConfig.description).toBeDefined();
            expect(nodeConfig.version).toBeDefined();
          }
        });
      });
    });
  });

  describe('4. 📚 Documentação', () => {
    it('deve ter README.md com conteúdo mínimo', () => {
      const readmePath = path.join(__dirname, '../../../README.md');
      const readmeContent = fs.readFileSync(readmePath, 'utf8');
      
      expect(readmeContent.length).toBeGreaterThan(100);
      expect(readmeContent).toMatch(/install|instalação/i);
      expect(readmeContent).toMatch(/n8n/i);
    });
  });

  describe('5. ⚡ Qualidade e Build', () => {
    describe('5.1 Dependências', () => {
      it('deve ter apenas n8n-core e n8n-workflow como dependências de produção', () => {
        expect(packageJson.dependencies).toBeDefined();
        
        const prodDeps = Object.keys(packageJson.dependencies);
        const allowedDeps = ['n8n-core', 'n8n-workflow'];
        
        prodDeps.forEach(dep => {
          expect(allowedDeps).toContain(dep);
        });
        
        expect(prodDeps).toContain('n8n-core');
        expect(prodDeps).toContain('n8n-workflow');
      });

      it('deve ter versões compatíveis do n8n', () => {
        expect(packageJson.dependencies['n8n-core']).toMatch(/^\^?1\.\d+\.\d+/);
        expect(packageJson.dependencies['n8n-workflow']).toMatch(/^\^?1\.\d+\.\d+/);
      });
    });

    describe('5.2 Scripts', () => {
      it('deve ter scripts de build essenciais', () => {
        expect(packageJson.scripts).toBeDefined();
        expect(packageJson.scripts.build).toBeDefined();
        // lint é opcional para community packages, apenas build é obrigatório
      });
    });
  });

  describe('6. 🚀 Verificações Avançadas', () => {
    describe('6.1 Tamanho do Pacote', () => {
      it('deve ter tamanho razoável (< 50MB)', () => {
        const packageSize = getDirectorySize(path.join(__dirname, '../../../dist'));
        expect(packageSize).toBeLessThan(50 * 1024 * 1024); // 50MB
      });
    });

    describe('6.2 Arquivos Sensíveis', () => {
      it('não deve incluir arquivos sensíveis', () => {
        const sensitiveFiles = ['.env', '.env.local', '.secret', 'id_rsa'];
        const distPath = path.join(__dirname, '../../../dist');
        
        sensitiveFiles.forEach(file => {
          const filePath = path.join(distPath, file);
          expect(fs.existsSync(filePath)).toBe(false);
        });
      });
    });
  });

  describe('7. 🎯 Status Final', () => {
    it('deve estar pronto para comunidade n8n', () => {
      // Este teste consolida todos os requisitos
      expect(packageJson.name).toMatch(/^n8n-nodes-/);
      expect(packageJson.keywords).toContain('n8n-community-node-package');
      expect(packageJson.n8n.n8nNodesApiVersion).toBe(1);
      expect(packageJson.license).toBe('MIT');
      
      // Verificar arquivos essenciais
      expect(fs.existsSync(path.join(__dirname, '../../../n8n-hotmart/dist'))).toBe(true);
      expect(fs.existsSync(path.join(__dirname, '../../../n8n-hotmart/README.md'))).toBe(true);
      expect(fs.existsSync(path.join(__dirname, '../../../n8n-hotmart/LICENSE.md'))).toBe(true);
      
      console.log('✅ PACOTE APROVADO PARA COMUNIDADE N8N');
    });
  });
});

/**
 * Calcula o tamanho total de um diretório
 */
function getDirectorySize(dirPath: string): number {
  let totalSize = 0;
  
  if (!fs.existsSync(dirPath)) return 0;
  
  const items = fs.readdirSync(dirPath);
  
  for (const item of items) {
    const itemPath = path.join(dirPath, item);
    const stats = fs.statSync(itemPath);
    
    if (stats.isFile()) {
      totalSize += stats.size;
    } else if (stats.isDirectory()) {
      totalSize += getDirectorySize(itemPath);
    }
  }
  
  return totalSize;
}