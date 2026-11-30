
import type {
  PredictRequest,
  PredictResponse,
} from "@/types/prediction";

interface ApiError {
  detail?: unknown;
}

export class PredictionServiceError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "PredictionServiceError";
  }
}

export async function predictChurn(
  customer: PredictRequest,
  signal?: AbortSignal,
): Promise<PredictResponse> {
  let response: Response;

  try {
    response = await fetch("/api/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(customer),
      signal,
    });
  } catch {
    throw new PredictionServiceError(
      "Não foi possível conectar ao serviço de previsão.",
      0,
    );
  }

  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({}));

    const messages: Record<number, string> = {
      400: "Os dados enviados são inválidos.",
      422: "Verifique os dados informados e tente novamente.",
      500: "Ocorreu um erro interno durante a previsão.",
      502: "Não foi possível conectar ao backend.",
      503: "O modelo de previsão está temporariamente indisponível.",
    };

    throw new PredictionServiceError(
      messages[response.status] ??
        (typeof error.detail === "string"
          ? error.detail
          : "Não foi possível realizar a previsão."),
      response.status,
    );
  }

  return (await response.json()) as PredictResponse;
}
