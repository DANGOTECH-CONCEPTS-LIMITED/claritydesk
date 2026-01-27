/**
 * Home Service
 * Handles API calls and external data operations
 */

import { BaseService } from './BaseService';

export interface FetchDataResponse {
  message: string;
  timestamp: number;
}

export class HomeService extends BaseService {
  /**
   * Fetch data from API
   * Simulates an API call
   */
  async fetchData(): Promise<FetchDataResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate API response
    return {
      message: 'Data loaded successfully!',
      timestamp: Date.now(),
    };
  }

  /**
   * Submit form data
   */
  async submitData(data: { message: string }): Promise<{ success: boolean }> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    return { success: true };
  }
}
