
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PredictionResult } from "@/components/prediction/PredictionResult";
import type { PredictResponse } from "@/types/prediction";

describe("PredictionResult", () => {
  it("displays a high-risk prediction", () => {
    const prediction: PredictResponse = {
      churn_probability: 0.779,
      churn_prediction: 1,
    };

    render(<PredictionResult prediction={prediction} />);

    expect(
      screen.getByRole("heading", {
        name: "Resultado da previsão",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("77,90%")).toBeInTheDocument();

    expect(
      screen.getByText("Maior risco de cancelamento"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("progressbar"),
    ).toHaveAttribute("aria-valuenow", "77.9");
  });

  it("displays a low-risk prediction", () => {
    const prediction: PredictResponse = {
      churn_probability: 0.2,
      churn_prediction: 0,
    };

    render(<PredictionResult prediction={prediction} />);

    expect(screen.getByText("20,00%")).toBeInTheDocument();

    expect(
      screen.getByText("Menor risco de cancelamento"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("progressbar"),
    ).toHaveAttribute("aria-valuenow", "20");
  });

  it("provides accessible probability information", () => {
    const prediction: PredictResponse = {
      churn_probability: 0.4567,
      churn_prediction: 1,
    };

    render(<PredictionResult prediction={prediction} />);

    const progressbar = screen.getByRole("progressbar");

    expect(progressbar).toHaveAttribute("aria-valuemin", "0");
    expect(progressbar).toHaveAttribute("aria-valuemax", "100");
    expect(progressbar).toHaveAttribute(
      "aria-valuetext",
      "45,67%",
    );
  });

  it("explains that the prediction is statistical", () => {
    const prediction: PredictResponse = {
      churn_probability: 0.779,
      churn_prediction: 1,
    };

    render(<PredictionResult prediction={prediction} />);

    expect(
      screen.getByText(/estimativa estatística baseada nos dados/i),
    ).toBeInTheDocument();
  });
});
