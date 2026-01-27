/**
 * Home Controller
 * Example controller demonstrating the controller architecture pattern
 */

import { BaseController } from './BaseController';
import { ControllerState } from '../types';

interface HomeState extends ControllerState {
  count: number;
  message: string;
}

export class HomeController extends BaseController {
  constructor() {
    super({
      loading: false,
      error: null,
      count: 0,
      message: 'Welcome to ClarityDesk!',
    });
  }

  /**
   * Initialize the controller
   */
  async init(): Promise<void> {
    // Perform any initialization logic here
    // e.g., load initial data, setup listeners, etc.
    console.log('HomeController initialized');
  }

  /**
   * Increment counter
   */
  incrementCount(): void {
    const currentState = this.getState() as HomeState;
    this.setState({
      count: currentState.count + 1,
    });
  }

  /**
   * Decrement counter
   */
  decrementCount(): void {
    const currentState = this.getState() as HomeState;
    this.setState({
      count: Math.max(0, currentState.count - 1),
    });
  }

  /**
   * Reset counter
   */
  resetCount(): void {
    this.setState({
      count: 0,
    });
  }

  /**
   * Update message
   */
  updateMessage(message: string): void {
    this.setState({ message });
  }

  /**
   * Example async operation
   */
  async fetchData(): Promise<void> {
    try {
      this.setLoading(true);
      this.setError(null);

      // Simulate API call
      await new Promise<void>(resolve => setTimeout(() => resolve(), 1000));

      // Update state with fetched data
      this.setState({
        message: 'Data loaded successfully!',
      });
    } catch (error) {
      this.setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      this.setLoading(false);
    }
  }
}
