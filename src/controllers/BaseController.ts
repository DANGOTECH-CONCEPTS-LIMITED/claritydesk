/**
 * Base Controller Class
 * All controllers should extend this class to maintain consistency
 */

import { ControllerState } from '../types';

export abstract class BaseController {
  protected state: ControllerState;
  protected listeners: Set<(state: ControllerState) => void>;

  constructor(initialState: ControllerState = { loading: false, error: null }) {
    this.state = { ...initialState };
    this.listeners = new Set();
  }

  /**
   * Get current state
   */
  getState(): ControllerState {
    return { ...this.state };
  }

  /**
   * Update state and notify listeners
   */
  protected setState(updates: Partial<ControllerState>): void {
    this.state = { ...this.state, ...updates };
    this.notifyListeners();
  }

  /**
   * Set loading state
   */
  protected setLoading(loading: boolean): void {
    this.setState({ loading });
  }

  /**
   * Set error state
   */
  protected setError(error: string | null): void {
    this.setState({ error });
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: ControllerState) => void): () => void {
    this.listeners.add(listener);
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Notify all listeners of state changes
   */
  protected notifyListeners(): void {
    this.listeners.forEach(listener => {
      listener(this.getState());
    });
  }

  /**
   * Cleanup method - should be called when controller is no longer needed
   */
  destroy(): void {
    this.listeners.clear();
  }

  /**
   * Initialize method - called when controller is first created
   */
  abstract init(): void | Promise<void>;
}
