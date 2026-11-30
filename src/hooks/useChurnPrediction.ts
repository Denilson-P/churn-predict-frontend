
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  predictChurn,
  PredictionServiceError,
} from "@/services/predictionService";

import type {
  PredictRequest,
  PredictResponse,
} from "@/types/prediction";

interface UseChurnPredictionReturn {
  prediction: PredictResponse | null;
  isLoading: boolean;
  error: string | null;
  predict: (customer: PredictRequest) => Promise<void>;
  reset: () => void;
}

export function useChurnPrediction(): UseChurnPredictionReturn {
  const [prediction, setPrediction] = useState<PredictResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const reset = useCallback(() => {
    requestIdRef.current += 1;

    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    setPrediction(null);
    setError(null);
    setIsLoading(false);
  }, []);

  const predict = useCallback(async (customer: PredictRequest) => {
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;

    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const result = await predictChurn(customer, controller.signal);

      if (requestId !== requestIdRef.current) {
        return;
      }

      setPrediction(result);
    } catch (caughtError: unknown) {
      if (
        controller.signal.aborted ||
        requestId !== requestIdRef.current
      ) {
        return;
      }

      if (caughtError instanceof PredictionServiceError) {
        setError(caughtError.message);
      } else {
        setError("Ocorreu um erro inesperado ao realizar a previsão.");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      abortControllerRef.current?.abort();
    };
  }, []);

  return {
    prediction,
    isLoading,
    error,
    predict,
    reset,
  };
}
