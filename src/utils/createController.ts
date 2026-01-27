/**
 * createController Factory Function
 * Creates a controller that returns { data, actions } structure
 * Following the add-property architecture pattern
 */

import { useCallback, useState, useRef, useEffect } from 'react';

export interface ControllerData<T = any> {
  formData?: T;
  errors?: Record<string, string>;
  loading: boolean;
  error: string | null;
  showErrorCard?: boolean;
  [key: string]: any;
}

export interface ControllerActions {
  [key: string]: (...args: any[]) => void | Promise<void>;
}

export interface ControllerReturn<TData extends ControllerData, TActions extends ControllerActions> {
  data: TData;
  actions: TActions;
}

/**
 * Factory function to create a controller hook
 * Returns { data, actions } structure for consistent consumption by screens
 */
export function createController<TData extends ControllerData, TActions extends ControllerActions>(
  controllerFn: () => ControllerReturn<TData, TActions>
): () => ControllerReturn<TData, TActions> {
  return () => {
    const [data, setData] = useState<TData>(() => controllerFn().data);
    const actionsRef = useRef<TActions>(controllerFn().actions);
    const controllerFnRef = useRef(controllerFn);

    // Update controller function reference
    useEffect(() => {
      controllerFnRef.current = controllerFn;
    }, [controllerFn]);

    // Recreate actions when controller function changes
    useEffect(() => {
      const result = controllerFnRef.current();
      actionsRef.current = result.actions;
      setData(result.data);
    }, [controllerFn]);

    // Note: Actions are already wrapped by the controller function
    // No need to wrap them again here

    return {
      data,
      actions: actionsRef.current,
    };
  };
}

/**
 * Hook factory that creates a controller hook with state management
 * This is the recommended way to create controllers
 */
export function useControllerFactory<TData extends ControllerData, TActions extends ControllerActions>(
  controllerFn: () => ControllerReturn<TData, TActions>
): ControllerReturn<TData, TActions> {
  const [data, setData] = useState<TData>(() => controllerFn().data);
  const controllerFnRef = useRef(controllerFn);

  // Update controller function reference
  useEffect(() => {
    controllerFnRef.current = controllerFn;
  }, [controllerFn]);

  // Create actions with state setters
  const createActions = useCallback((): TActions => {
    const result = controllerFnRef.current();
    return result.actions;
  }, []);

  const actions = useRef<TActions>(createActions()).current;

  // Update data when controller function changes
  useEffect(() => {
    const result = controllerFnRef.current();
    setData(result.data);
  }, [controllerFn]);

  return {
    data,
    actions,
  };
}
