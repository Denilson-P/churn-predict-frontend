
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { PredictionForm } from "@/components/prediction/PredictionForm";

const { mockPredict, mockReset } = vi.hoisted(() => ({
  mockPredict: vi.fn(),
  mockReset: vi.fn(),
}));

vi.mock("@/hooks/useChurnPrediction", () => ({
  useChurnPrediction: () => ({
    prediction: null,
    isLoading: false,
    error: null,
    predict: mockPredict,
    reset: mockReset,
  }),
}));

type TestUser = ReturnType<typeof userEvent.setup>;

const internetFieldIds = [
  "OnlineSecurity",
  "OnlineBackup",
  "DeviceProtection",
  "TechSupport",
  "StreamingTV",
  "StreamingMovies",
];

async function selectField(
  user: TestUser,
  fieldName: string,
  value: string,
): Promise<void> {
  const element = document.getElementById(
    `prediction-${fieldName}`,
  );

  if (!(element instanceof HTMLSelectElement)) {
    throw new Error(
      `Campo de seleção não encontrado: ${fieldName}`,
    );
  }

  await user.selectOptions(element, value);
}

function getSelectField(
  fieldName: string,
): HTMLSelectElement {
  const element = document.getElementById(
    `prediction-${fieldName}`,
  );

  if (!(element instanceof HTMLSelectElement)) {
    throw new Error(
      `Campo de seleção não encontrado: ${fieldName}`,
    );
  }

  return element;
}

async function fillValidForm(
  user: TestUser,
): Promise<void> {
  await selectField(user, "gender", "Female");
  await selectField(user, "SeniorCitizen", "0");
  await selectField(user, "Partner", "No");
  await selectField(user, "Dependents", "No");

  await user.type(
    screen.getByLabelText("Tempo como cliente (meses)"),
    "5",
  );

  await selectField(user, "PhoneService", "Yes");
  await selectField(user, "MultipleLines", "No");
  await selectField(
    user,
    "InternetService",
    "Fiber optic",
  );

  for (const field of internetFieldIds) {
    await selectField(
      user,
      field,
      field.startsWith("Streaming") ? "Yes" : "No",
    );
  }

  await selectField(
    user,
    "Contract",
    "Month-to-month",
  );

  await selectField(
    user,
    "PaperlessBilling",
    "Yes",
  );

  await selectField(
    user,
    "PaymentMethod",
    "Electronic check",
  );

  await user.type(
    screen.getByLabelText("Valor mensal"),
    "85.5",
  );

  await user.type(
    screen.getByLabelText("Valor total cobrado"),
    "427.5",
  );
}

describe("PredictionForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPredict.mockResolvedValue(undefined);
  });

  it("renders all 19 customer fields", () => {
    render(<PredictionForm />);

    expect(
      screen.getAllByRole("combobox"),
    ).toHaveLength(16);

    expect(
      screen.getAllByRole("spinbutton"),
    ).toHaveLength(3);

    expect(
      screen.getByRole("heading", {
        name: "Previsão de cancelamento",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Calcular previsão",
      }),
    ).toBeInTheDocument();
  });

  it("validates empty fields before sending a prediction", async () => {
    const user = userEvent.setup();

    render(<PredictionForm />);

    await user.click(
      screen.getByRole("button", {
        name: "Calcular previsão",
      }),
    );

    expect(
      screen.getByText(
        "Não foi possível validar o formulário.",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /Existem 19 campos que precisam de atenção/,
      ),
    ).toBeInTheDocument();

    expect(mockPredict).not.toHaveBeenCalled();

    expect(
      screen.getByLabelText("Gênero"),
    ).toHaveFocus();
  });

  it("automatically adjusts multiple lines when phone service is unavailable", async () => {
    const user = userEvent.setup();

    render(<PredictionForm />);

    await selectField(
      user,
      "PhoneService",
      "No",
    );

    const multipleLines = screen.getByLabelText(
      "Múltiplas linhas",
    );

    expect(multipleLines).toHaveValue(
      "No phone service",
    );

    expect(multipleLines).toBeDisabled();

    expect(
      screen.getByText(
        "Preenchido automaticamente porque o cliente não possui telefone.",
      ),
    ).toBeInTheDocument();
  });

  it("automatically adjusts internet-dependent services", async () => {
    const user = userEvent.setup();

    render(<PredictionForm />);

    await selectField(
      user,
      "InternetService",
      "No",
    );

    for (const field of internetFieldIds) {
      const select = getSelectField(field);

      expect(select).toHaveValue(
        "No internet service",
      );

      expect(select).toBeDisabled();
    }
  });

  it("unlocks dependent fields when services become available", async () => {
    const user = userEvent.setup();

    render(<PredictionForm />);

    await selectField(
      user,
      "PhoneService",
      "No",
    );

    await selectField(
      user,
      "PhoneService",
      "Yes",
    );

    const multipleLines = screen.getByLabelText(
      "Múltiplas linhas",
    );

    expect(multipleLines).not.toBeDisabled();
    expect(multipleLines).toHaveValue("");

    await selectField(
      user,
      "InternetService",
      "No",
    );

    await selectField(
      user,
      "InternetService",
      "DSL",
    );

    const onlineSecurity = screen.getByLabelText(
      "Segurança online",
    );

    expect(onlineSecurity).not.toBeDisabled();
    expect(onlineSecurity).toHaveValue("");
  });

  it("submits the expected API payload when all fields are valid", async () => {
    const user = userEvent.setup();

    render(<PredictionForm />);

    await fillValidForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Calcular previsão",
      }),
    );

    expect(mockPredict).toHaveBeenCalledTimes(1);

    expect(mockPredict).toHaveBeenCalledWith({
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
    });
  });

  it("rejects invalid numeric values", async () => {
    const user = userEvent.setup();

    render(<PredictionForm />);

    await user.type(
      screen.getByLabelText("Tempo como cliente (meses)"),
      "2.5",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Calcular previsão",
      }),
    );

    expect(
      screen.getByText(
        "Informe um número inteiro de meses.",
      ),
    ).toBeInTheDocument();

    expect(mockPredict).not.toHaveBeenCalled();
  });

  it("clears the form when the reset button is clicked", async () => {
    const user = userEvent.setup();

    render(<PredictionForm />);

    await selectField(
      user,
      "PhoneService",
      "No",
    );

    await user.type(
      screen.getByLabelText("Tempo como cliente (meses)"),
      "12",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Limpar formulário",
      }),
    );

    expect(
      screen.getByLabelText("Serviço telefônico"),
    ).toHaveValue("");

    expect(
      screen.getByLabelText("Múltiplas linhas"),
    ).toHaveValue("");

    expect(
      screen.getByLabelText("Tempo como cliente (meses)"),
    ).toHaveValue(null);

    expect(mockReset).toHaveBeenCalled();
  });
});
