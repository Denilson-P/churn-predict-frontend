
"use client";

import { useState, type FormEvent } from "react";

import { useChurnPrediction } from "@/hooks/useChurnPrediction";
import type { PredictRequest } from "@/types/prediction";

type FormValues = {
  [K in keyof PredictRequest]: string;
};

type FieldName = keyof PredictRequest;

interface FieldOption {
  label: string;
  value: string;
}

interface FieldConfig {
  name: FieldName;
  label: string;
  options?: FieldOption[];
  type?: "number";
  step?: string;
}

const yesNoOptions: FieldOption[] = [
  { label: "Sim", value: "Yes" },
  { label: "Não", value: "No" },
];

const internetOptions: FieldOption[] = [
  ...yesNoOptions,
  { label: "Sem serviço de internet", value: "No internet service" },
];

const sections: { title: string; fields: FieldConfig[] }[] = [
  {
    title: "Perfil do cliente",
    fields: [
      {
        name: "gender",
        label: "Gênero",
        options: [
          { label: "Feminino", value: "Female" },
          { label: "Masculino", value: "Male" },
        ],
      },
      {
        name: "SeniorCitizen",
        label: "Cliente com 65 anos ou mais",
        options: [
          { label: "Sim", value: "1" },
          { label: "Não", value: "0" },
        ],
      },
      { name: "Partner", label: "Possui parceiro(a)", options: yesNoOptions },
      { name: "Dependents", label: "Possui dependentes", options: yesNoOptions },
      {
        name: "tenure",
        label: "Tempo como cliente (meses)",
        type: "number",
        step: "1",
      },
    ],
  },
  {
    title: "Serviços contratados",
    fields: [
      { name: "PhoneService", label: "Serviço telefônico", options: yesNoOptions },
      {
        name: "MultipleLines",
        label: "Múltiplas linhas",
        options: [
          ...yesNoOptions,
          { label: "Sem serviço telefônico", value: "No phone service" },
        ],
      },
      {
        name: "InternetService",
        label: "Tipo de internet",
        options: [
          { label: "DSL", value: "DSL" },
          { label: "Fibra óptica", value: "Fiber optic" },
          { label: "Sem internet", value: "No" },
        ],
      },
      { name: "OnlineSecurity", label: "Segurança online", options: internetOptions },
      { name: "OnlineBackup", label: "Backup online", options: internetOptions },
      {
        name: "DeviceProtection",
        label: "Proteção de dispositivos",
        options: internetOptions,
      },
      { name: "TechSupport", label: "Suporte técnico", options: internetOptions },
      { name: "StreamingTV", label: "Streaming de TV", options: internetOptions },
      {
        name: "StreamingMovies",
        label: "Streaming de filmes",
        options: internetOptions,
      },
    ],
  },
  {
    title: "Contrato e faturamento",
    fields: [
      {
        name: "Contract",
        label: "Tipo de contrato",
        options: [
          { label: "Mensal", value: "Month-to-month" },
          { label: "Anual", value: "One year" },
          { label: "Dois anos", value: "Two year" },
        ],
      },
      {
        name: "PaperlessBilling",
        label: "Faturamento digital",
        options: yesNoOptions,
      },
      {
        name: "PaymentMethod",
        label: "Método de pagamento",
        options: [
          { label: "Transferência automática", value: "Bank transfer (automatic)" },
          { label: "Cartão de crédito automático", value: "Credit card (automatic)" },
          { label: "Cheque eletrônico", value: "Electronic check" },
          { label: "Cheque enviado pelo correio", value: "Mailed check" },
        ],
      },
      {
        name: "MonthlyCharges",
        label: "Valor mensal",
        type: "number",
        step: "0.01",
      },
      {
        name: "TotalCharges",
        label: "Valor total cobrado",
        type: "number",
        step: "0.01",
      },
    ],
  },
];

const initialValues = Object.fromEntries(
  sections.flatMap((section) =>
    section.fields.map((field) => [field.name, ""]),
  ),
) as FormValues;

const internetFields: FieldName[] = [
  "OnlineSecurity",
  "OnlineBackup",
  "DeviceProtection",
  "TechSupport",
  "StreamingTV",
  "StreamingMovies",
];

function validate(values: FormValues): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {};

  for (const section of sections) {
    for (const field of section.fields) {
      const value = values[field.name];

      if (value.trim() === "") {
        errors[field.name] = "Preencha este campo para calcular a previsão.";
        continue;
      }

      if (field.options && !field.options.some((option) => option.value === value)) {
        errors[field.name] = "Selecione uma opção válida.";
      }

      if (field.type === "number") {
        const number = Number(value);

        if (!Number.isFinite(number) || number < 0) {
          errors[field.name] = "Informe um número válido maior ou igual a zero.";
        } else if (field.name === "tenure" && !Number.isInteger(number)) {
          errors[field.name] = "Informe um número inteiro de meses.";
        }
      }
    }
  }

  if (values.PhoneService === "No" && values.MultipleLines !== "No phone service") {
    errors.MultipleLines = "Sem telefone, selecione 'Sem serviço telefônico'.";
  }

  if (values.PhoneService === "Yes" && values.MultipleLines === "No phone service") {
    errors.MultipleLines = "Selecione Sim ou Não para múltiplas linhas.";
  }

  for (const field of internetFields) {
    if (values.InternetService === "No" && values[field] !== "No internet service") {
      errors[field] = "Sem internet, selecione 'Sem serviço de internet'.";
    }

    if (
      (values.InternetService === "DSL" || values.InternetService === "Fiber optic") &&
      values[field] === "No internet service"
    ) {
      errors[field] = "Selecione Sim ou Não para este serviço.";
    }
  }

  return errors;
}

function toPredictRequest(values: FormValues): PredictRequest {
  return {
    gender: values.gender as PredictRequest["gender"],
    SeniorCitizen: Number(values.SeniorCitizen) as 0 | 1,
    Partner: values.Partner as PredictRequest["Partner"],
    Dependents: values.Dependents as PredictRequest["Dependents"],
    tenure: Number(values.tenure),
    PhoneService: values.PhoneService as PredictRequest["PhoneService"],
    MultipleLines: values.MultipleLines as PredictRequest["MultipleLines"],
    InternetService: values.InternetService as PredictRequest["InternetService"],
    OnlineSecurity: values.OnlineSecurity as PredictRequest["OnlineSecurity"],
    OnlineBackup: values.OnlineBackup as PredictRequest["OnlineBackup"],
    DeviceProtection: values.DeviceProtection as PredictRequest["DeviceProtection"],
    TechSupport: values.TechSupport as PredictRequest["TechSupport"],
    StreamingTV: values.StreamingTV as PredictRequest["StreamingTV"],
    StreamingMovies: values.StreamingMovies as PredictRequest["StreamingMovies"],
    Contract: values.Contract as PredictRequest["Contract"],
    PaperlessBilling: values.PaperlessBilling as PredictRequest["PaperlessBilling"],
    PaymentMethod: values.PaymentMethod as PredictRequest["PaymentMethod"],
    MonthlyCharges: Number(values.MonthlyCharges),
    TotalCharges: Number(values.TotalCharges),
  };
}

export function PredictionForm() {
  const [values, setValues] = useState<FormValues>({ ...initialValues });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const { prediction, isLoading, error, predict, reset } = useChurnPrediction();

  function handleChange(name: FieldName, value: string) {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      reset();
      return;
    }

    await predict(toPredictRequest(values));
  }

  function handleReset() {
    setValues({ ...initialValues });
    setErrors({});
    reset();
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Previsão de cancelamento</h1>
          <p className="mt-2 text-sm text-gray-500">
            Informe os dados do cliente para estimar a probabilidade de churn.
            Você pode preencher os campos livremente, mas todos são necessários
            para calcular a previsão.
          </p>
        </div>

        {sections.map((section) => (
          <fieldset
            key={section.title}
            className="rounded-xl border border-gray-200 p-6 dark:border-gray-700"
          >
            <legend className="px-2 text-lg font-semibold">
              {section.title}
            </legend>

            <div className="grid gap-5 md:grid-cols-2">
              {section.fields.map((field) => {
                const fieldError = errors[field.name];
                const inputId = `prediction-${field.name}`;

                return (
                  <div key={field.name} className="flex flex-col gap-2">
                    <label htmlFor={inputId} className="text-sm font-medium">
                      {field.label}
                    </label>

                    {field.options ? (
                      <select
                        id={inputId}
                        value={values[field.name]}
                        onChange={(event) =>
                          handleChange(field.name, event.target.value)
                        }
                        aria-invalid={Boolean(fieldError)}
                        aria-describedby={fieldError ? `${inputId}-error` : undefined}
                        disabled={isLoading}
                        className="rounded-lg border border-gray-300 bg-transparent p-3 dark:border-gray-600"
                      >
                        <option value="">Selecione uma opção</option>
                        {field.options.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={inputId}
                        type="number"
                        min="0"
                        step={field.step}
                        value={values[field.name]}
                        onChange={(event) =>
                          handleChange(field.name, event.target.value)
                        }
                        placeholder="Informe o valor"
                        aria-invalid={Boolean(fieldError)}
                        aria-describedby={fieldError ? `${inputId}-error` : undefined}
                        disabled={isLoading}
                        className="rounded-lg border border-gray-300 bg-transparent p-3 dark:border-gray-600"
                      />
                    )}

                    {fieldError && (
                      <p
                        id={`${inputId}-error`}
                        role="alert"
                        className="text-sm text-red-600"
                      >
                        {fieldError}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </fieldset>
        ))}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        {prediction && (
          <section
            aria-live="polite"
            className="rounded-xl border border-gray-200 p-6 dark:border-gray-700"
          >
            <h2 className="text-lg font-semibold">Resultado da previsão</h2>
            <p className="mt-3">
              Probabilidade de cancelamento:{" "}
              <strong>{(prediction.churn_probability * 100).toFixed(2)}%</strong>
            </p>
            <p className="mt-2">
              Classificação:{" "}
              <strong>
                {prediction.churn_prediction === 1
                  ? "Maior risco de cancelamento"
                  : "Menor risco de cancelamento"}
              </strong>
            </p>
          </section>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            {isLoading ? "Calculando..." : "Calcular previsão"}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={isLoading}
            className="rounded-lg border border-gray-300 px-6 py-3 font-semibold dark:border-gray-600"
          >
            Limpar formulário
          </button>
        </div>
      </form>
    </div>
  );
}
