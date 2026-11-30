
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  predictChurn,
  PredictionServiceError,
} from "@/services/predictionService";

import type {
  PredictRequest,
  PredictResponse,
} from "@/types/prediction";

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

function mockResponse(
  status: number,
  body: unknown,
): void {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    }),
  );
}

describe("predictionService", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns the prediction when the API responds with 200", async () => {
    mockResponse(200, prediction);

    const result = await predictChurn(customer);

    expect(result).toEqual(prediction);
    expect(fetch).toHaveBeenCalledWith(
      "/api/predict",
      expect.objectContaining({
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(customer),
      }),
    );
  });

  it.each([
    [400, "Os dados enviados são inválidos."],
    [422, "Verifique os dados informados e tente novamente."],
    [500, "Ocorreu um erro interno durante a previsão."],
    [502, "Não foi possível conectar ao backend."],
    [503, "O modelo de previsão está temporariamente indisponível."],
  ])(
    "handles HTTP %i with a readable error",
    async (status, message) => {
      mockResponse(status, {
        detail: "Backend error",
      });

      await expect(predictChurn(customer)).rejects.toMatchObject({
        name: "PredictionServiceError",
        status,
        message,
      });
    },
  );

  it("handles connection failures", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    await expect(predictChurn(customer)).rejects.toMatchObject({
      name: "PredictionServiceError",
      status: 0,
      message: "Não foi possível conectar ao serviço de previsão.",
    });
  });

  it("preserves unknown API error messages", async () => {
    mockResponse(418, {
      detail: "Erro personalizado do backend.",
    });

    await expect(predictChurn(customer)).rejects.toThrow(
      "Erro personalizado do backend.",
    );
  });

  it("creates a typed service error", () => {
    const error = new PredictionServiceError("Erro de teste.", 400);

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("PredictionServiceError");
    expect(error.status).toBe(400);
    expect(error.message).toBe("Erro de teste.");
  });
});
