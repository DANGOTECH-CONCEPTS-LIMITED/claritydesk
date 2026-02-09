/**
 * Custom hooks for working with controllers
 */

import { useEffect, useState, useRef } from 'react';
import { BaseController } from '../controllers/BaseController';
import { ControllerState } from '../types';

/**
 * Hook to use a controller and automatically subscribe to state changes
 */
export function useController<T extends BaseController>(controller: T): ControllerState {
  const [state, setState] = useState<ControllerState>(controller.getState());

  useEffect(() => {
    // Subscribe to controller state changes
    const unsubscribe = controller.subscribe(newState => {
      setState(newState);
    });

    // Initialize controller if not already initialized
    controller.init();

    // Cleanup on unmount
    return () => {
      unsubscribe();
      controller.destroy();
    };
  }, [controller]);

  return state;
}

/**
 * Hook to create and manage a controller instance
 */
export function useControllerInstance<T extends BaseController>(
  ControllerClass: new () => T,
  _deps: any[] = []
): T {
  const controllerRef = useRef<T | null>(null);

  if (!controllerRef.current) {
    controllerRef.current = new ControllerClass();
  }

  useEffect(() => {
    return () => {
      if (controllerRef.current) {
        controllerRef.current.destroy();
      }
    };
  }, []);

  return controllerRef.current;
}
