
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useChurnPrediction } from "@/hooks/useChurnPrediction";
import {
  predictChurn,
  PredictionServiceError,
} from "@/services/predictionService";

import type {
  PredictRequest,
  PredictResponse,
} from "@/types/prediction";

vi.mock("@/services/predictionService", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@/services/predictionService")>();

  return {
    ...original,
    predictChurn: vi.fn(),
  };
});

const mockedPredictChurn = vi.mocked(predictChurn);

const customer: PredictRequest = {
  gender: "Female",
  SeniorCitizen: 0,
  Partner: "No",
  Dependents: "No",
  tenure: 5,
  PhoneService: "Yes",
  MultipleLines: "No",
  InternetService: "Fiber optic",
  OnlineSecurity: "No",
  OnlineBackup: "No",
  DeviceProtection: "No",
  TechSupport: "No",
  StreamingTV: "Yes",
  StreamingMovies: "Yes",
  Contract: "Month-to-month",
  PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check",
  MonthlyCharges: 85.5,
  TotalCharges: 427.5,
};

const prediction: PredictResponse = {
  churn_probability: 0.779,
  churn_prediction: 1,
};

describe("useChurnPrediction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("starts with empty states", () => {
    const { result } = renderHook(() => useChurnPrediction());

    expect(result.current.prediction).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it("stores a successful prediction", async () => {
    mockedPredictChurn.mockResolvedValue(prediction);

    const { result } = renderHook(() => useChurnPrediction());

    await act(async () => {
      await result.current.predict(customer);
    });

    expect(mockedPredictChurn).toHaveBeenCalledWith(
      customer,
      expect.any(AbortSignal),
    );

    expect(result.current.prediction).toEqual(prediction);
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it("sets loading state while processing", async () => {
    let resolvePrediction!: (value: PredictResponse) => void;

    mockedPredictChurn.mockImplementation(
      () =>
        new Promise<PredictResponse>((resolve) => {
          resolvePrediction = resolve;
        }),
    );

    const { result } = renderHook(() => useChurnPrediction());

    let pendingRequest!: Promise<void>;

    act(() => {
      pendingRequest = result.current.predict(customer);
    });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.prediction).toBeNull();

    await act(async () => {
      resolvePrediction(prediction);
      await pendingRequest;
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.prediction).toEqual(prediction);
  });

  it("handles service errors", async () => {
    mockedPredictChurn.mockRejectedValue(
      new PredictionServiceError(
        "Não foi possível conectar ao backend.",
        502,
      ),
    );

    const { result } = renderHook(() => useChurnPrediction());

    await act(async () => {
      await result.current.predict(customer);
    });

    expect(result.current.error).toBe(
      "Não foi possível conectar ao backend.",
    );
    expect(result.current.prediction).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it("handles unexpected errors", async () => {
    mockedPredictChurn.mockRejectedValue(
      new Error("Unexpected error"),
    );

    const { result } = renderHook(() => useChurnPrediction());

    await act(async () => {
      await result.current.predict(customer);
    });

    expect(result.current.error).toBe(
      "Ocorreu um erro inesperado ao realizar a previsão.",
    );
    expect(result.current.prediction).toBeNull();
  });

  it("resets previous prediction and errors", async () => {
    mockedPredictChurn.mockResolvedValue(prediction);

    const { result } = renderHook(() => useChurnPrediction());

    await act(async () => {
      await result.current.predict(customer);
    });

    expect(result.current.prediction).toEqual(prediction);

    act(() => {
      result.current.reset();
    });

    expect(result.current.prediction).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it("ignores a cancelled request after reset", async () => {
    let resolvePrediction!: (value: PredictResponse) => void;

    mockedPredictChurn.mockImplementation(
      () =>
        new Promise<PredictResponse>((resolve) => {
          resolvePrediction = resolve;
        }),
    );

    const { result } = renderHook(() => useChurnPrediction());

    let pendingRequest!: Promise<void>;

    act(() => {
      pendingRequest = result.current.predict(customer);
    });

    act(() => {
      result.current.reset();
    });

    await act(async () => {
      resolvePrediction(prediction);
      await pendingRequest;
    });

    expect(result.current.prediction).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it("keeps only the most recent prediction", async () => {
    const resolvers: Array<(value: PredictResponse) => void> = [];

    mockedPredictChurn.mockImplementation(
      () =>
        new Promise<PredictResponse>((resolve) => {
          resolvers.push(resolve);
        }),
    );

    const { result } = renderHook(() => useChurnPrediction());

    let firstRequest!: Promise<void>;
    let secondRequest!: Promise<void>;

    act(() => {
      firstRequest = result.current.predict(customer);
      secondRequest = result.current.predict(customer);
    });

    const latestPrediction: PredictResponse = {
      churn_probability: 0.2,
      churn_prediction: 0,
    };

    await act(async () => {
      resolvers[1](latestPrediction);
      await secondRequest;
    });

    await act(async () => {
      resolvers[0](prediction);
      await firstRequest;
    });

    await waitFor(() => {
      expect(result.current.prediction).toEqual(latestPrediction);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });
});
