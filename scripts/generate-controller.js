#!/usr/bin/env node

/**
 * Controller Generator Script
 * Generates controller files following the add-property architecture pattern
 * 
 * Usage: npm run generate:controller <feature-name>
 * Example: npm run generate:controller auth
 */

const fs = require('fs');
const path = require('path');

const featureName = process.argv[2];

if (!featureName) {
  console.error('❌ Error: Feature name is required');
  console.log('Usage: npm run generate:controller <feature-name>');
  console.log('Example: npm run generate:controller auth');
  process.exit(1);
}

// Convert feature name to proper case
const toPascalCase = (str) => {
  return str
    .split(/[-_]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
};

const toCamelCase = (str) => {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
};

const toKebabCase = (str) => {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase();
};

const FeatureName = toPascalCase(featureName);
const featureNameCamel = toCamelCase(featureName);
const featureNameKebab = toKebabCase(featureName);

const srcDir = path.join(process.cwd(), 'src');
const typesDir = path.join(srcDir, 'types');
const servicesDir = path.join(srcDir, 'services');
const hooksDir = path.join(srcDir, 'hooks');
const viewsDir = path.join(srcDir, 'views');

// Ensure directories exist
[typesDir, servicesDir, hooksDir, viewsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Template for types file
const typesTemplate = `/**
 * ${FeatureName} Feature Types
 * Following the add-property architecture pattern
 */

export interface ${FeatureName}FormData {
  // TODO: Add your form fields here
  field1: string;
}

export interface ${FeatureName}Errors {
  // TODO: Add error fields matching form fields
  field1?: string;
}

export interface ${FeatureName}Data {
  formData: ${FeatureName}FormData;
  errors: ${FeatureName}Errors;
  loading: boolean;
  error: string | null;
  showErrorCard: boolean;
}

export interface ${FeatureName}Actions {
  // TODO: Add your action handlers
  handleField1Change: (value: string) => void;
  handleSubmit: () => Promise<void>;
  dismissError: () => void;
}
`;

// Template for service file
const serviceTemplate = `/**
 * ${FeatureName} Service
 * Handles API calls and external data operations
 */

import { BaseService } from './BaseService';
import { ${FeatureName}FormData } from '../types/${featureNameKebab}.types';

export class ${FeatureName}Service extends BaseService {
  /**
   * Submit form data
   */
  async submitData(data: ${FeatureName}FormData): Promise<{ success: boolean }> {
    // TODO: Implement API call
    // return this.post('/api/endpoint', data);
    
    // Simulate API call for now
    await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
    return { success: true };
  }

  /**
   * Fetch data
   */
  async fetchData(): Promise<any> {
    // TODO: Implement API call
    // return this.get('/api/endpoint');
    
    // Simulate API call for now
    await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
    return { data: {} };
  }
}
`;

// Template for hook file
const hookTemplate = `/**
 * ${FeatureName} Hook
 * Thin service wrapper - minimal business logic
 * Connects controller to services
 * Returns { data, actions } structure following add-property pattern
 */

import { useCallback, useState, useRef } from 'react';
import { ${FeatureName}Data, ${FeatureName}Actions, ${FeatureName}FormData, ${FeatureName}Errors } from '../types/${featureNameKebab}.types';
import { ${FeatureName}Service } from '../services/${FeatureName}Service';

/**
 * ${FeatureName} Controller Hook
 * Returns { data, actions } structure
 * This is the controller layer - manages UI state and orchestration
 */
export function use${FeatureName}(): { data: ${FeatureName}Data; actions: ${FeatureName}Actions } {
  const [formData, setFormData] = useState<${FeatureName}FormData>({
    // TODO: Initialize with default values
    field1: '',
  });
  const [errors, setErrors] = useState<${FeatureName}Errors>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrorCard, setShowErrorCard] = useState(false);

  // Service instance - created once and reused
  const serviceRef = useRef(new ${FeatureName}Service());

  // Validation functions
  const validateField1 = useCallback((value: string): string => {
    // TODO: Implement validation logic
    if (!value.trim()) {
      return 'Field1 is required';
    }
    return '';
  }, []);

  // Actions
  const handleField1Change = useCallback((value: string) => {
    setFormData(prev => ({ ...prev, field1: value }));
    
    // Field-level validation on change
    const error = validateField1(value);
    setErrors(prev => ({ ...prev, field1: error || undefined }));
  }, [validateField1]);

  const handleSubmit = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setShowErrorCard(false);

      // Form-level validation on submit
      const field1Error = validateField1(formData.field1);

      if (field1Error) {
        setErrors({
          field1: field1Error || undefined,
        });
        setError('Please fix validation errors');
        setShowErrorCard(true);
        setLoading(false);
        return;
      }

      // Call service (thin wrapper - service handles API)
      const result = await serviceRef.current.submitData(formData);

      // TODO: Handle success (e.g., navigation, update state)
      // navigation.navigate(ROUTES.SUCCESS);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      setShowErrorCard(true);
    } finally {
      setLoading(false);
    }
  }, [formData, validateField1]);

  const dismissError = useCallback(() => {
    setShowErrorCard(false);
    setError(null);
  }, []);

  const data: ${FeatureName}Data = {
    formData,
    errors,
    loading,
    error,
    showErrorCard,
  };

  const actions: ${FeatureName}Actions = {
    handleField1Change,
    handleSubmit,
    dismissError,
  };

  return { data, actions };
}
`;

// Template for view file
const viewTemplate = `/**
 * ${FeatureName} View Component
 * Presentational component - UI only, no business logic
 * Consumes { data, actions } from controller hook
 */

import React from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { use${FeatureName} } from '../hooks/use${FeatureName}';
import { Button } from '../components/Button';
import { ErrorCard } from '../components/ErrorCard';

export const ${FeatureName}View: React.FC = () => {
  const { data, actions } = use${FeatureName}();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        
        <Text style={styles.title}>${FeatureName}</Text>
        <Text style={styles.subtitle}>Controller Architecture Example</Text>

        <View style={styles.card}>
          {/* Error Card */}
          {data?.error && data?.showErrorCard && (
            <ErrorCard
              message={data.error}
              onDismiss={actions.dismissError}
              visible={data.showErrorCard}
            />
          )}

          {/* Form Fields */}
          <View style={styles.inputSection}>
            <Text style={styles.label}>Field 1</Text>
            <TextInput
              style={[
                styles.input,
                data?.errors?.field1 && styles.inputError,
              ]}
              value={data?.formData?.field1 || ''}
              onChangeText={actions.handleField1Change}
              placeholder="Enter field 1"
              editable={!data.loading}
            />
            {data?.errors?.field1 && (
              <Text style={styles.errorText}>{data.errors.field1}</Text>
            )}
          </View>

          {/* Submit Button */}
          <Button
            title={data.loading ? 'Submitting...' : 'Submit'}
            onPress={actions.handleSubmit}
            loading={data.loading}
            variant="primary"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputSection: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFF',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    marginTop: 4,
  },
});
`;

// Write files
const files = [
  { path: path.join(typesDir, `${featureNameKebab}.types.ts`), content: typesTemplate },
  { path: path.join(servicesDir, `${FeatureName}Service.ts`), content: serviceTemplate },
  { path: path.join(hooksDir, `use${FeatureName}.ts`), content: hookTemplate },
  { path: path.join(viewsDir, `${FeatureName}View.tsx`), content: viewTemplate },
];

let createdCount = 0;
files.forEach(({ path: filePath, content }) => {
  if (fs.existsSync(filePath)) {
    console.log(`⚠️  Skipping ${filePath} (already exists)`);
  } else {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Created ${filePath}`);
    createdCount++;
  }
});

// Update index files
const updateIndexFile = (dir, fileName, exportName) => {
  const indexPath = path.join(dir, 'index.ts');
  let indexContent = '';
  
  if (fs.existsSync(indexPath)) {
    indexContent = fs.readFileSync(indexPath, 'utf8');
  } else {
    indexContent = '/**\n * Exports\n */\n\n';
  }
  
  const exportLine = `export { ${exportName} } from './${fileName}';\n`;
  
  if (!indexContent.includes(exportLine)) {
    indexContent += exportLine;
    fs.writeFileSync(indexPath, indexContent, 'utf8');
    console.log(`✅ Updated ${indexPath}`);
  }
};

updateIndexFile(typesDir, `${featureNameKebab}.types`, `* from './${featureNameKebab}.types'`);
updateIndexFile(servicesDir, `${FeatureName}Service`, `${FeatureName}Service`);
updateIndexFile(hooksDir, `use${FeatureName}`, `use${FeatureName}`);
updateIndexFile(viewsDir, `${FeatureName}View`, `${FeatureName}View`);

console.log(`\n🎉 Successfully generated ${createdCount} files for "${FeatureName}" feature!`);
console.log(`\n📝 Next steps:`);
console.log(`   1. Review and update the generated files`);
console.log(`   2. Add your form fields to ${FeatureName}FormData`);
console.log(`   3. Implement validation logic`);
console.log(`   4. Update service methods with actual API calls`);
console.log(`   5. Customize the view component as needed`);
console.log(`\n📚 See docs/controller-template.md for detailed examples\n`);
