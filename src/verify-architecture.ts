/**
 * LAYER-BY-LAYER DEPENDENCY VERIFICATION
 * 
 * This file verifies that each layer only imports from the layers below it.
 * Run this to confirm the architecture is correct.
 */

import * as fs from 'fs';
import * as path from 'path';

const srcDir = path.join(process.cwd(), 'src');

interface ImportAnalysis {
  file: string;
  layer: string;
  imports: string[];
  violations: string[];
}

const layerRules = {
  repository: {
    canImport: ['types', 'utils', 'prisma'],
    cannotImport: ['services', 'controllers', 'routes', 'jobs', 'mqtt'],
  },
  service: {
    canImport: ['repository', 'types', 'utils'],
    cannotImport: ['controllers', 'routes', 'jobs', 'mqtt'],
  },
  controller: {
    canImport: ['services', 'types', 'utils', 'routes', 'mqtt', 'jobs'],
    cannotImport: ['repositories'],
  },
};

function getLayer(filePath: string): string | null {
  if (filePath.includes('repositories')) return 'repository';
  if (filePath.includes('services')) return 'service';
  if (filePath.includes('controllers')) return 'controller';
  return null;
}

function extractImports(content: string): string[] {
  const importRegex = /import\s+(?:{[^}]+}|[^\s]+)\s+from\s+['"]([^'"]+)['"]/g;
  const imports: string[] = [];
  let match;

  while ((match = importRegex.exec(content)) !== null) {
    imports.push(match[1]);
  }

  return imports;
}

function analyzeFile(filePath: string): ImportAnalysis | null {
  const layer = getLayer(filePath);
  if (!layer) return null;

  const content = fs.readFileSync(filePath, 'utf-8');
  const imports = extractImports(content);
  const rules = layerRules[layer as keyof typeof layerRules];

  const violations: string[] = [];

  for (const importPath of imports) {
    for (const forbidden of rules.cannotImport) {
      if (importPath.includes(forbidden)) {
        violations.push(
          `❌ Layer "${layer}" cannot import from "${forbidden}": ${importPath}`
        );
      }
    }
  }

  return {
    file: filePath.replace(srcDir, 'src'),
    layer,
    imports,
    violations,
  };
}

function walkDir(dir: string, files: string[] = []): string[] {
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      if (!item.startsWith('.') && item !== 'node_modules' && item !== 'dist') {
        walkDir(fullPath, files);
      }
    } else if (item.endsWith('.ts') && !item.endsWith('.test.ts')) {
      files.push(fullPath);
    }
  }

  return files;
}

function main() {
  console.log('\n========================================');
  console.log('  THREE-LAYER ARCHITECTURE VERIFICATION');
  console.log('========================================\n');

  const files = walkDir(srcDir);
  const analyses: ImportAnalysis[] = [];
  let totalViolations = 0;

  for (const file of files) {
    const analysis = analyzeFile(file);
    if (analysis) {
      analyses.push(analysis);
      totalViolations += analysis.violations.length;
    }
  }

  // Group by layer
  const byLayer = {
    repository: analyses.filter((a) => a.layer === 'repository'),
    service: analyses.filter((a) => a.layer === 'service'),
    controller: analyses.filter((a) => a.layer === 'controller'),
  };

  console.log('📋 REPOSITORY LAYER FILES:');
  for (const analysis of byLayer.repository) {
    console.log(`   ✅ ${analysis.file}`);
    if (analysis.violations.length > 0) {
      for (const violation of analysis.violations) {
        console.log(`      ${violation}`);
      }
    }
  }

  console.log('\n📋 SERVICE LAYER FILES:');
  for (const analysis of byLayer.service) {
    console.log(`   ✅ ${analysis.file}`);
    if (analysis.violations.length > 0) {
      for (const violation of analysis.violations) {
        console.log(`      ${violation}`);
      }
    }
  }

  console.log('\n📋 CONTROLLER LAYER FILES:');
  for (const analysis of byLayer.controller) {
    console.log(`   ✅ ${analysis.file}`);
    if (analysis.violations.length > 0) {
      for (const violation of analysis.violations) {
        console.log(`      ${violation}`);
      }
    }
  }

  console.log('\n========================================');
  if (totalViolations === 0) {
    console.log('✅ Architecture verification PASSED');
    console.log('   All layers follow dependency rules');
  } else {
    console.log(`❌ Architecture verification FAILED`);
    console.log(`   Found ${totalViolations} violation(s)`);
  }
  console.log('========================================\n');

  process.exit(totalViolations > 0 ? 1 : 0);
}

main();
