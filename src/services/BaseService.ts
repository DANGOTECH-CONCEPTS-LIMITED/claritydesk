/**
 * Base Service Class
 * For API calls and external data operations
 */

export abstract class BaseService {
  protected baseURL: string;

  constructor(baseURL?: string) {
    this.baseURL = baseURL || '';
  }

  /**
   * Generic GET request
   */
  protected async get<T>(endpoint: string, timeoutMs = 15000): Promise<T> {
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    } finally {
      clearTimeout(timerId);
    }
  }

  /**
   * Generic POST request
   */
  protected async post<T>(endpoint: string, data: any, timeoutMs = 15000): Promise<T> {
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    } finally {
      clearTimeout(timerId);
    }
  }

  /**
   * Generic PUT request
   */
  protected async put<T>(endpoint: string, data: any): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  /**
   * Generic DELETE request
   */
  protected async delete<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
}
