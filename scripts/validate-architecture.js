#!/usr/bin/env node

/**
 * Architecture Validation Script
 * Validates that code follows the add-property architecture pattern
 * 
 * Usage: npm run validate:architecture
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const srcDir = path.join(process.cwd(), 'src');
const errors = [];
const warnings = [];
const successes = [];
let totalChecks = 0;

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function logError(file, message) {
  errors.push({ file, message });
  totalChecks++;
  console.log(`${colors.red}❌ ERROR${colors.reset}: ${file}`);
  console.log(`   ${message}\n`);
}

function logWarning(file, message) {
  warnings.push({ file, message });
  totalChecks++;
  console.log(`${colors.yellow}⚠️  WARNING${colors.reset}: ${file}`);
  console.log(`   ${message}\n`);
}

function logSuccess(message) {
  successes.push({ message });
  totalChecks++;
  console.log(`${colors.green}✅${colors.reset} ${message}`);
}

function calculateScore() {
  if (totalChecks === 0) return 0;
  
  // Scoring system:
  // - Each success = +1 point
  // - Each warning = -0.5 points (minor issue)
  // - Each error = -2 points (critical issue)
  
  const successPoints = successes.length;
  const warningPenalty = warnings.length * 0.5;
  const errorPenalty = errors.length * 2;
  
  // Calculate points earned
  const pointsEarned = successPoints - warningPenalty - errorPenalty;
  const maxPossiblePoints = totalChecks;
  
  // Calculate percentage
  const percentage = (pointsEarned / maxPossiblePoints) * 100;
  
  // Ensure score is between 0 and 100
  return Math.max(0, Math.min(100, Math.round(percentage)));
}

function getRating(score) {
  if (score >= 95) return { label: '🏆 Outstanding', color: colors.green };
  if (score >= 85) return { label: '⭐ Excellent', color: colors.green };
  if (score >= 75) return { label: '👍 Very Good', color: colors.green };
  if (score >= 65) return { label: '✅ Good', color: colors.yellow };
  if (score >= 50) return { label: '⚠️  Fair', color: colors.yellow };
  if (score >= 35) return { label: '⚠️  Needs Improvement', color: colors.yellow };
  if (score >= 20) return { label: '❌ Poor', color: colors.red };
  return { label: '❌ Very Bad', color: colors.red };
}

// Check if file exists
function fileExists(filePath) {
  return fs.existsSync(filePath);
}

// Read file content
function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    return null;
  }
}

// Get all TypeScript/JavaScript files in a directory
function getFiles(dir, extensions = ['.ts', '.tsx'], excludeIndex = true) {
  const files = [];
  
  if (!fs.existsSync(dir)) {
    return files;
  }
  
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
      files.push(...getFiles(fullPath, extensions, excludeIndex));
    } else if (stat.isFile()) {
      const ext = path.extname(item);
      const isIndexFile = item === 'index.ts' || item === 'index.tsx';
      
      // Skip index files if excludeIndex is true
      if (excludeIndex && isIndexFile) {
        continue;
      }
      
      if (extensions.includes(ext)) {
        files.push(fullPath);
      }
    }
  }
  
  return files;
}

// Validate hook files
function validateHook(filePath) {
  const content = readFile(filePath);
  if (!content) return;
  
  const relativePath = path.relative(process.cwd(), filePath);
  
  // Skip index files
  if (relativePath.includes('index.ts')) {
    return;
  }
  
  // Check if hook returns { data, actions }
  if (!content.includes('return { data, actions }') && 
      !content.includes('return {data, actions}') &&
      !content.includes('return { data, actions };')) {
    logError(relativePath, 'Hook must return { data, actions } structure');
  }
  
  // Check if hook uses useState for state management
  if (content.includes('useAsyncTask')) {
    logError(relativePath, 'Hook should not use useAsyncTask - use manual state management');
  }
  
  // Check for proper state structure (only if it's a controller hook)
  if (content.includes('export function use') && 
      !content.includes('formData') && 
      !content.includes('loading') && 
      !content.includes('error')) {
    logWarning(relativePath, 'Hook should include formData, loading, and error states');
  }
  
  // Check for useCallback usage
  const actionHandlers = content.match(/(handle\w+|on\w+)\s*[:=]\s*(?:useCallback|\([^)]*\)\s*=>)/g);
  if (actionHandlers) {
    actionHandlers.forEach(handler => {
      if (!handler.includes('useCallback')) {
        logWarning(relativePath, `Action handler should use useCallback: ${handler.split(':')[0]}`);
      }
    });
  }
  
  // Check for showErrorCard state
  if (content.includes('error') && !content.includes('showErrorCard')) {
    logWarning(relativePath, 'Consider adding showErrorCard state for ErrorCard component');
  }
}

// Validate view files
function validateView(filePath) {
  const content = readFile(filePath);
  if (!content) return;
  
  const relativePath = path.relative(process.cwd(), filePath);
  
  // Skip index files
  if (relativePath.includes('index.ts')) {
    return;
  }
  
  // Check if view consumes { data, actions }
  if (!content.includes('const { data, actions }')) {
    logError(relativePath, 'View must consume { data, actions } from hook');
  }
  
  // Check for business logic in views (should not have)
  // But allow navigation.navigate in comments or as part of hook usage
  const businessLogicPatterns = [
    { pattern: /useState\(/, name: 'useState' },
    { pattern: /useEffect\(/, name: 'useEffect' },
    { pattern: /fetch\(/, name: 'fetch' },
    { pattern: /axios\./, name: 'axios' },
  ];
  
  businessLogicPatterns.forEach(({ pattern, name }) => {
    if (pattern.test(content) && 
        !content.includes('// TODO:') && 
        !content.includes('// NOTE:') &&
        !content.includes(`// ${name}`)) {
      logWarning(relativePath, `View should not contain ${name} - move to hook`);
    }
  });
  
  // Check for ErrorCard usage
  if (content.includes('error') && !content.includes('ErrorCard')) {
    logWarning(relativePath, 'Consider using ErrorCard component for error display');
  }
  
  // Check for KeyboardAvoidingView
  if (content.includes('TextInput') && !content.includes('KeyboardAvoidingView')) {
    logWarning(relativePath, 'Forms with TextInput should use KeyboardAvoidingView');
  }
  
  // Check for ScrollView
  if (content.includes('TextInput') && !content.includes('ScrollView')) {
    logWarning(relativePath, 'Forms should be wrapped in ScrollView');
  }
}

// Validate service files
function validateService(filePath) {
  const content = readFile(filePath);
  if (!content) return;
  
  const relativePath = path.relative(process.cwd(), filePath);
  
  // Skip BaseService itself
  if (relativePath.includes('BaseService')) {
    return;
  }
  
  // Check if service extends BaseService
  if (!content.includes('extends BaseService')) {
    logWarning(relativePath, 'Service should extend BaseService');
  }
  
  // Check for UI state in services (should not have)
  if (content.includes('useState') || content.includes('useEffect')) {
    logError(relativePath, 'Service should not contain React hooks - services are pure functions');
  }
}

// Validate type files
function validateTypes(filePath) {
  const content = readFile(filePath);
  if (!content) return;
  
  const relativePath = path.relative(process.cwd(), filePath);
  
  // Skip generic index.ts files
  if (relativePath === 'src/types/index.ts') {
    return;
  }
  
  // Check for required interfaces (only for feature-specific type files)
  const requiredInterfaces = ['FormData', 'Errors', 'Data', 'Actions'];
  const hasAllInterfaces = requiredInterfaces.every(iface => 
    content.includes(`interface`) && content.includes(iface)
  );
  
  if (!hasAllInterfaces && content.includes('interface')) {
    logWarning(relativePath, 'Types file should include FormData, Errors, Data, and Actions interfaces');
  }
  
  // Check for showErrorCard in Data interface
  if (content.includes('interface') && content.includes('Data') && !content.includes('showErrorCard')) {
    logWarning(relativePath, 'Data interface should include showErrorCard: boolean');
  }
}

// Main validation function
function validateArchitecture() {
  console.log(`${colors.cyan}🔍 Validating Architecture...${colors.reset}\n`);
  
  // Validate hooks
  const hookFiles = getFiles(path.join(srcDir, 'hooks'));
  console.log(`${colors.blue}Checking ${hookFiles.length} hook file(s)...${colors.reset}`);
  hookFiles.forEach(validateHook);
  
  // Validate views
  const viewFiles = getFiles(path.join(srcDir, 'views'));
  console.log(`${colors.blue}Checking ${viewFiles.length} view file(s)...${colors.reset}`);
  viewFiles.forEach(validateView);
  
  // Validate services
  const serviceFiles = getFiles(path.join(srcDir, 'services'));
  console.log(`${colors.blue}Checking ${serviceFiles.length} service file(s)...${colors.reset}`);
  serviceFiles.forEach(validateService);
  
  // Validate types
  const typeFiles = getFiles(path.join(srcDir, 'types'));
  console.log(`${colors.blue}Checking ${typeFiles.length} type file(s)...${colors.reset}`);
  typeFiles.forEach(validateTypes);
  
  // Check directory structure
  console.log(`${colors.blue}Checking directory structure...${colors.reset}`);
  const requiredDirs = ['hooks', 'views', 'services', 'types', 'components'];
  requiredDirs.forEach(dir => {
    const dirPath = path.join(srcDir, dir);
    if (!fileExists(dirPath)) {
      logError('Directory Structure', `Missing required directory: src/${dir}/`);
    } else {
      logSuccess(`Directory src/${dir}/ exists`);
    }
  });
  
  // Calculate score
  const score = calculateScore();
  const rating = getRating(score);
  
  // Summary
  console.log(`\n${colors.cyan}📊 Validation Summary${colors.reset}\n`);
  
  // Score display
  console.log(`${'='.repeat(50)}`);
  console.log(`${rating.color}${rating.label}${colors.reset}`);
  console.log(`${colors.cyan}Architecture Score: ${score}%${colors.reset}`);
  console.log(`${'='.repeat(50)}\n`);
  
  // Breakdown
  console.log(`${colors.green}✅ Passed Checks: ${successes.length}${colors.reset}`);
  
  if (warnings.length > 0) {
    console.log(`${colors.yellow}⚠️  Warnings: ${warnings.length}${colors.reset}`);
  }
  
  if (errors.length > 0) {
    console.log(`${colors.red}❌ Errors: ${errors.length}${colors.reset}`);
  }
  
  console.log(`${colors.blue}📋 Total Checks: ${totalChecks}${colors.reset}\n`);
  
  // Exit with appropriate code
  if (errors.length > 0) {
    console.log(`${colors.red}Please fix the errors above before proceeding.${colors.reset}\n`);
    process.exit(1);
  } else if (warnings.length > 0) {
    console.log(`${colors.yellow}⚠️  Please review the warnings above to improve your score.${colors.reset}\n`);
    process.exit(0);
  } else {
    console.log(`${colors.green}🎉 All architecture checks passed!${colors.reset}\n`);
    process.exit(0);
  }
}

// Run validation
validateArchitecture();
