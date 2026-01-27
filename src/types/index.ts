/**
 * Common types and interfaces for the application
 */

export interface BaseState {
  loading: boolean;
  error: string | null;
}

export interface ControllerState extends BaseState {
  [key: string]: any;
}

export type ControllerCallback<T = void> = (data?: T) => void;
