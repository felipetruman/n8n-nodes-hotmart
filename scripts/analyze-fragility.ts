#!/usr/bin/env ts-node
/**
 * Script de Análise de Fragilidade de Código
 * 
 * Identifica pontos frágeis no código que podem quebrar facilmente:
 * - Funções muito grandes
 * - Complexidade ciclomática alta
 * - Muitas dependências
 * - Código duplicado
 * - Falta de validação
 */

import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';
import { glob } from 'glob';

interface FragilityReport {
  file: string;
  issues: FragilityIssue[];
  score: number; // 0-100, onde 100 é muito frágil
}

interface FragilityIssue {
  type: 'complexity' | 'size' | 'validation' | 'duplication' | 'dependencies';
  severity: 'low' | 'medium' | 'high';
  line?: number;
  message: string;
}

class FragilityAnalyzer {
  private reports: FragilityReport[] = [];

  async analyze(pattern: string = 'nodes/**/*.ts'): Promise<void> {
    const files = await glob(pattern, {
      ignore: ['**/*.test.ts', '**/*.spec.ts', '**/node_modules/**'],
    });

    console.log(`🔍 Analisando ${files.length} arquivos...\n`);

    for (const file of files) {
      const report = await this.analyzeFile(file);
      if (report.issues.length > 0) {
        this.reports.push(report);
      }
    }

    this.printReport();
  }

  private async analyzeFile(filePath: string): Promise<FragilityReport> {
    const content = fs.readFileSync(filePath, 'utf-8');
    const sourceFile = ts.createSourceFile(
      filePath,
      content,
      ts.ScriptTarget.Latest,
      true
    );

    const issues: FragilityIssue[] = [];

    // Análise de complexidade e tamanho
    this.analyzeComplexity(sourceFile, issues);
    
    // Análise de validação
    this.analyzeValidation(sourceFile, issues);
    
    // Análise de dependências
    this.analyzeDependencies(sourceFile, issues);
    
    // Análise de duplicação
    this.analyzeDuplication(content, issues);

    const score = this.calculateScore(issues);

    return {
      file: path.relative(process.cwd(), filePath),
      issues,
      score,
    };
  }

  private analyzeComplexity(sourceFile: ts.SourceFile, issues: FragilityIssue[]): void {
    const visit = (node: ts.Node) => {
      if (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node)) {
        const functionName = node.name?.getText() || 'anonymous';
        
        // Tamanho da função
        const lines = this.countLines(node);
        if (lines > 50) {
          issues.push({
            type: 'size',
            severity: lines > 100 ? 'high' : 'medium',
            line: sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1,
            message: `Função '${functionName}' tem ${lines} linhas (máximo recomendado: 50)`,
          });
        }

        // Complexidade ciclomática
        const complexity = this.calculateCyclomaticComplexity(node);
        if (complexity > 10) {
          issues.push({
            type: 'complexity',
            severity: complexity > 20 ? 'high' : 'medium',
            line: sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1,
            message: `Função '${functionName}' tem complexidade ${complexity} (máximo recomendado: 10)`,
          });
        }
      }

      ts.forEachChild(node, visit);
    };

    visit(sourceFile);
  }

  private analyzeValidation(sourceFile: ts.SourceFile, issues: FragilityIssue[]): void {
    const text = sourceFile.getText();
    
    // Procura por acessos diretos sem validação
    const patterns = [
      /\.\w+\[['"`]\w+['"`]\]\s*\./g, // objeto['prop'].algo sem validação
      /\bas\s+any\b/g, // cast para any
      /\/\/ @ts-ignore/g, // ts-ignore
      /!\s*\./g, // non-null assertion
    ];

    patterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const pos = sourceFile.getLineAndCharacterOfPosition(match.index);
        issues.push({
          type: 'validation',
          severity: 'medium',
          line: pos.line + 1,
          message: `Possível falta de validação: ${match[0]}`,
        });
      }
    });
  }

  private analyzeDependencies(sourceFile: ts.SourceFile, issues: FragilityIssue[]): void {
    let importCount = 0;
    
    const visit = (node: ts.Node) => {
      if (ts.isImportDeclaration(node)) {
        importCount++;
      }
      ts.forEachChild(node, visit);
    };

    visit(sourceFile);

    if (importCount > 15) {
      issues.push({
        type: 'dependencies',
        severity: importCount > 25 ? 'high' : 'medium',
        message: `Arquivo tem ${importCount} imports (máximo recomendado: 15)`,
      });
    }
  }

  private analyzeDuplication(content: string, issues: FragilityIssue[]): void {
    const lines = content.split('\n');
    const duplicates = new Map<string, number[]>();

    // Procura por linhas duplicadas (ignora linhas muito curtas)
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.length > 30 && !line.startsWith('//') && !line.startsWith('*')) {
        if (!duplicates.has(line)) {
          duplicates.set(line, []);
        }
        duplicates.get(line)!.push(i + 1);
      }
    }

    // Reporta duplicações significativas
    duplicates.forEach((lineNumbers, line) => {
      if (lineNumbers.length > 2) {
        issues.push({
          type: 'duplication',
          severity: lineNumbers.length > 5 ? 'high' : 'medium',
          message: `Linha duplicada ${lineNumbers.length} vezes: "${line.substring(0, 50)}..."`,
        });
      }
    });
  }

  private countLines(node: ts.Node): number {
    const text = node.getText();
    return text.split('\n').length;
  }

  private calculateCyclomaticComplexity(node: ts.Node): number {
    let complexity = 1;

    const visit = (n: ts.Node) => {
      switch (n.kind) {
        case ts.SyntaxKind.IfStatement:
        case ts.SyntaxKind.ConditionalExpression:
        case ts.SyntaxKind.CatchClause:
        case ts.SyntaxKind.CaseClause:
        case ts.SyntaxKind.DefaultClause:
          complexity++;
          break;
        case ts.SyntaxKind.WhileStatement:
        case ts.SyntaxKind.ForStatement:
        case ts.SyntaxKind.ForInStatement:
        case ts.SyntaxKind.ForOfStatement:
        case ts.SyntaxKind.DoStatement:
          complexity++;
          break;
        case ts.SyntaxKind.BinaryExpression:
          const binary = n as ts.BinaryExpression;
          if (
            binary.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
            binary.operatorToken.kind === ts.SyntaxKind.BarBarToken
          ) {
            complexity++;
          }
          break;
      }
      ts.forEachChild(n, visit);
    };

    visit(node);
    return complexity;
  }

  private calculateScore(issues: FragilityIssue[]): number {
    let score = 0;
    
    issues.forEach(issue => {
      switch (issue.severity) {
        case 'high':
          score += 10;
          break;
        case 'medium':
          score += 5;
          break;
        case 'low':
          score += 2;
          break;
      }
    });

    return Math.min(score, 100);
  }

  private printReport(): void {
    if (this.reports.length === 0) {
      console.log('✅ Nenhum problema de fragilidade encontrado!');
      return;
    }

    // Ordena por score (mais frágil primeiro)
    this.reports.sort((a, b) => b.score - a.score);

    console.log('📊 Relatório de Fragilidade\n');
    console.log('Arquivos mais frágeis:');
    console.log('======================\n');

    this.reports.forEach(report => {
      const emoji = report.score > 50 ? '🔴' : report.score > 25 ? '🟡' : '🟢';
      console.log(`${emoji} ${report.file} (Score: ${report.score})`);
      
      report.issues.forEach(issue => {
        const severityEmoji = {
          high: '❗',
          medium: '⚠️',
          low: 'ℹ️',
        }[issue.severity];
        
        const line = issue.line ? ` [linha ${issue.line}]` : '';
        console.log(`  ${severityEmoji} ${issue.message}${line}`);
      });
      
      console.log('');
    });

    // Estatísticas gerais
    const totalIssues = this.reports.reduce((sum, r) => sum + r.issues.length, 0);
    const avgScore = this.reports.reduce((sum, r) => sum + r.score, 0) / this.reports.length;
    
    console.log('\n📈 Estatísticas:');
    console.log(`  Total de arquivos analisados: ${this.reports.length}`);
    console.log(`  Total de problemas encontrados: ${totalIssues}`);
    console.log(`  Score médio de fragilidade: ${avgScore.toFixed(1)}`);
    
    // Recomendações
    console.log('\n💡 Recomendações:');
    if (avgScore > 50) {
      console.log('  - ⚠️ O código está muito frágil! Considere refatoração urgente.');
    } else if (avgScore > 25) {
      console.log('  - ⚡ O código tem fragilidade moderada. Planeje refatorações.');
    } else {
      console.log('  - ✅ O código está relativamente robusto.');
    }
    
    console.log('  - 📝 Use o comando "npm run test:mutation" para análise mais profunda');
    console.log('  - 🧪 Adicione mais testes para áreas frágeis');
    console.log('  - 🔄 Considere dividir funções grandes em menores');
  }
}

// Executa a análise
if (require.main === module) {
  const analyzer = new FragilityAnalyzer();
  const pattern = process.argv[2] || 'nodes/**/*.ts';
  
  analyzer.analyze(pattern).catch(console.error);
}