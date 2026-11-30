
import { NextRequest, NextResponse } from "next/server";

import type { PredictResponse } from "@/types/prediction";

const API_BASE_URL =
  process.env.FASTAPI_BASE_URL ?? "http://localhost:8000";

export async function POST(request: NextRequest) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { detail: "O corpo da requisição deve conter um JSON válido." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });

    const result: unknown = await response.json();

    if (!response.ok) {
      return NextResponse.json(result, {
        status: response.status,
      });
    }

    return NextResponse.json(result as PredictResponse, {
      status: 200,
    });
  } catch {
    return NextResponse.json(
      {
        detail:
          "Não foi possível conectar ao serviço de previsão. Tente novamente.",
      },
      { status: 502 },
    );
  }
}
