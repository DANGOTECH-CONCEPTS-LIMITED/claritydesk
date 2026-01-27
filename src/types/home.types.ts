/**
 * Home Feature Types
 * Following the add-property architecture pattern
 */

export interface HomeFormData {
  message: string;
}

export interface HomeErrors {
  message?: string;
}

export interface HomeData {
  formData: HomeFormData;
  errors: HomeErrors;
  loading: boolean;
  error: string | null;
  showErrorCard: boolean;
  count: number;
}

export interface HomeActions {
  handleIncrement: () => void;
  handleDecrement: () => void;
  handleReset: () => void;
  handleMessageChange: (message: string) => void;
  handleFetchData: () => Promise<void>;
  dismissError: () => void;
}
