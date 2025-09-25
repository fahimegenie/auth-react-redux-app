import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { setLoading } from '../store/slices/uiSlice';
import { showErrorNotification } from '../api/errorHandler';

export const useApi = () => {
  const dispatch = useDispatch();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const callApi = useCallback(async (apiCall, showLoader = true) => {
    if (showLoader) {
      setIsLoading(true);
      dispatch(setLoading(true));
    }
    
    try {
      setError(null);
      const response = await apiCall();
      
      if (response.success) {
        setData(response.data);
        return response;
      } else {
        setError(response.error);
        showErrorNotification(response.error);
        return response;
      }
    } catch (err) {
      const errorMessage = err.message || 'An unexpected error occurred';
      setError(errorMessage);
      showErrorNotification(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      if (showLoader) {
        setIsLoading(false);
        dispatch(setLoading(false));
      }
    }
  }, [dispatch]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    data,
    error,
    isLoading,
    callApi,
    reset,
  };
};

export default useApi;