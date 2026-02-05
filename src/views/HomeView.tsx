/**
 * Home View Component
 * Presentational component - UI only, no business logic
 * Consumes { data, actions } from controller hook
 */

import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHome } from '../hooks/useHome';
import { Button } from '../components/Button';
import { ErrorCard } from '../components/ErrorCard';

export const HomeView: React.FC = () => {
  const { data, actions } = useHome();

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>ClarityDesk</Text>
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

            {/* Message Input */}
            <View style={styles.inputSection}>
              <Text style={styles.label}>Message</Text>
              <TextInput
                style={[
                  styles.input,
                  data?.errors?.message && styles.inputError,
                ]}
                value={data?.formData?.message || ''}
                onChangeText={actions.handleMessageChange}
                placeholder="Enter a message"
                editable={!data.loading}
              />
              {data?.errors?.message && (
                <Text style={styles.errorText}>{data.errors.message}</Text>
              )}
            </View>

            {/* Counter Section */}
            <View style={styles.counterSection}>
              <Text style={styles.counterLabel}>Counter</Text>
              <Text style={styles.counterValue}>
                {data?.count !== undefined ? data.count : 0}
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonGroup}>
              <Button
                title="Decrement"
                onPress={actions.handleDecrement}
                variant="outline"
                disabled={data.loading}
              />
              <Button
                title="Increment"
                onPress={actions.handleIncrement}
                variant="primary"
                disabled={data.loading}
              />
            </View>

            <View style={styles.buttonGroup}>
              <Button
                title="Reset"
                onPress={actions.handleReset}
                variant="secondary"
                disabled={data.loading}
              />
              <Button
                title={data.loading ? 'Loading...' : 'Fetch Data'}
                onPress={actions.handleFetchData}
                loading={data.loading}
                variant="outline"
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  keyboardView: {
    flex: 1,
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
  counterSection: {
    alignItems: 'center',
    marginVertical: 24,
  },
  counterLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  counterValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
});
