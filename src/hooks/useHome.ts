/**
 * Home Hook
 * Thin service wrapper - minimal business logic
 * Connects controller to services
 * Returns { data, actions } structure following add-property pattern
 */

import { useCallback, useState, useRef } from 'react';
import { HomeData, HomeActions, HomeFormData, HomeErrors } from '../types/home.types';
import { HomeService } from '../services/HomeService';

/**
 * Home Controller Hook
 * Returns { data, actions } structure
 * This is the controller layer - manages UI state and orchestration
 */
export function useHome(): { data: HomeData; actions: HomeActions } {
  const [formData, setFormData] = useState<HomeFormData>({
    message: 'Welcome to ClarityDesk!',
  });
  const [errors, setErrors] = useState<HomeErrors>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrorCard, setShowErrorCard] = useState(false);
  const [count, setCount] = useState(0);

  // Service instance - created once and reused
  const homeServiceRef = useRef(new HomeService());

  // Validation functions
  const validateMessage = useCallback((message: string): string => {
    if (!message.trim()) {
      return 'Message cannot be empty';
    }
    if (message.length > 100) {
      return 'Message must be less than 100 characters';
    }
    return '';
  }, []);

  // Actions
  const handleIncrement = useCallback(() => {
    setCount(prev => prev + 1);
  }, []);

  const handleDecrement = useCallback(() => {
    setCount(prev => Math.max(0, prev - 1));
  }, []);

  const handleReset = useCallback(() => {
    setCount(0);
  }, []);

  const handleMessageChange = useCallback((message: string) => {
    setFormData(prev => ({ ...prev, message }));
    
    // Field-level validation on change
    const error = validateMessage(message);
    setErrors(prev => ({ ...prev, message: error || undefined }));
  }, [validateMessage]);

  const handleFetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setShowErrorCard(false);

      // Form-level validation on submit
      const messageError = validateMessage(formData.message);
      if (messageError) {
        setErrors(prev => ({ ...prev, message: messageError }));
        setError('Please fix validation errors');
        setShowErrorCard(true);
        setLoading(false);
        return;
      }

      // Call service (thin wrapper - service handles API)
      const result = await homeServiceRef.current.fetchData();

      // Update form data with result
      setFormData(prev => ({ ...prev, message: result.message }));
      setErrors({});
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
      setShowErrorCard(true);
    } finally {
      setLoading(false);
    }
  }, [formData.message, validateMessage]);

  const dismissError = useCallback(() => {
    setShowErrorCard(false);
    setError(null);
  }, []);

  const data: HomeData = {
    formData,
    errors,
    loading,
    error,
    showErrorCard,
    count,
  };

  const actions: HomeActions = {
    handleIncrement,
    handleDecrement,
    handleReset,
    handleMessageChange,
    handleFetchData,
    dismissError,
  };

  return { data, actions };
}
