import { useEffect, useState } from 'react';

import { ApiError } from '../../../shared/api/apiClient';
import { getEPCRAgencyInitialization } from '../api/epcrApi';
import type { EpcrAgencyInitialization } from '../types/epcrTypes';

type AgencyInitializationState = {
  data: EpcrAgencyInitialization | null;
  error: string | null;
  isLoading: boolean;
};

function useEPCRAgencyInitialization() {
  const [requestVersion, setRequestVersion] = useState(0);
  const [state, setState] = useState<AgencyInitializationState>({
    data: null,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    let isCurrentRequest = true;

    setState(current => ({ ...current, error: null, isLoading: true }));
    void getEPCRAgencyInitialization()
      .then(data => {
        if (isCurrentRequest) {
          setState({ data, error: null, isLoading: false });
        }
      })
      .catch(error => {
        if (isCurrentRequest) {
          setState(current => ({
            ...current,
            error:
              error instanceof ApiError
                ? error.message
                : 'Agency information could not be loaded. Try again.',
            isLoading: false,
          }));
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [requestVersion]);

  return {
    ...state,
    retry: () => setRequestVersion(version => version + 1),
  };
}

export default useEPCRAgencyInitialization;
