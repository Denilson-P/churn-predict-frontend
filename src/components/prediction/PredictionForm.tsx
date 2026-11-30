
"use client";

import { useState, type FormEvent } from "react";

import { PredictionResult } from "@/components/prediction/PredictionResult";
import { useChurnPrediction } from "@/hooks/useChurnPrediction";
import type { PredictRequest } from "@/types/prediction";

type FormValues = {
  [K in keyof PredictRequest]: string;
};

type FieldName = keyof PredictRequest;
type FormErrors = Partial<Record<FieldName, string>>;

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

interface FormSection {
  title: string;
  description: string;
  fields: FieldConfig[];
}

const yesNoOptions: FieldOption[] = [
  { label: "Sim", value: "Yes" },
  { label: "Não", value: "No" },
];

const internetOptions: FieldOption[] = [
  ...yesNoOptions,
  {
    label: "Sem serviço de internet",
    value: "No internet service",
  },
];

const internetFields: FieldName[] = [
  "OnlineSecurity",
  "OnlineBackup",
  "DeviceProtection",
  "TechSupport",
  "StreamingTV",
  "StreamingMovies",
];

const sections: FormSection[] = [
  {
    title: "Perfil do cliente",
    description: "Informações gerais sobre o cliente.",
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
      {
        name: "Partner",
        label: "Possui parceiro(a)",
        options: yesNoOptions,
      },
      {
        name: "Dependents",
        label: "Possui dependentes",
        options: yesNoOptions,
      },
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
    description:
      "Selecione os serviços utilizados pelo cliente. Algumas opções serão ajustadas automaticamente.",
    fields: [
      {
        name: "PhoneService",
        label: "Serviço telefônico",
        options: yesNoOptions,
      },
      {
        name: "MultipleLines",
        label: "Múltiplas linhas",
        options: [
          ...yesNoOptions,
          {
            label: "Sem serviço telefônico",
            value: "No phone service",
          },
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
      {
        name: "OnlineSecurity",
        label: "Segurança online",
        options: internetOptions,
      },
      {
        name: "OnlineBackup",
        label: "Backup online",
        options: internetOptions,
      },
      {
        name: "DeviceProtection",
        label: "Proteção de dispositivos",
        options: internetOptions,
      },
      {
        name: "TechSupport",
        label: "Suporte técnico",
        options: internetOptions,
      },
      {
        name: "StreamingTV",
        label: "Streaming de TV",
        options: internetOptions,
      },
      {
        name: "StreamingMovies",
        label: "Streaming de filmes",
        options: internetOptions,
      },
    ],
  },
  {
    title: "Contrato e faturamento",
    description: "Informações contratuais e histórico de cobranças.",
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
          {
            label: "Transferência automática",
            value: "Bank transfer (automatic)",
          },
          {
            label: "Cartão de crédito automático",
            value: "Credit card (automatic)",
          },
          {
            label: "Cheque eletrônico",
            value: "Electronic check",
          },
          {
            label: "Cheque enviado pelo correio",
            value: "Mailed check",
          },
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

function isInternetField(name: FieldName): boolean {
  return internetFields.includes(name);
}

function isFieldLocked(
  name: FieldName,
  values: FormValues,
): boolean {
  if (name === "MultipleLines") {
    return values.PhoneService === "No";
  }

  if (isInternetField(name)) {
    return values.InternetService === "No";
  }

  return false;
}

function getFieldHint(
  name: FieldName,
  values: FormValues,
): string | null {
  if (
    name === "MultipleLines" &&
    values.PhoneService === "No"
  ) {
    return "Preenchido automaticamente porque o cliente não possui telefone.";
  }

  if (
    isInternetField(name) &&
    values.InternetService === "No"
  ) {
    return "Preenchido automaticamente porque o cliente não possui internet.";
  }

  return null;
}

function updateDependentFields(
  values: FormValues,
  name: FieldName,
  value: string,
): FormValues {
  const updated: FormValues = {
    ...values,
    [name]: value,
  };

  if (name === "PhoneService") {
    if (value === "No") {
      updated.MultipleLines = "No phone service";
    } else if (
      updated.MultipleLines === "No phone service"
    ) {
      updated.MultipleLines = "";
    }
  }

  if (name === "InternetService") {
    for (const field of internetFields) {
      if (value === "No") {
        updated[field] = "No internet service";
      } else if (
        updated[field] === "No internet service"
      ) {
        updated[field] = "";
      }
    }
  }

  return updated;
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  for (const section of sections) {
    for (const field of section.fields) {
      const value = values[field.name];

      if (value.trim() === "") {
        errors[field.name] =
          "Preencha este campo para calcular a previsão.";
        continue;
      }

      if (
        field.options &&
        !field.options.some(
          (option) => option.value === value,
        )
      ) {
        errors[field.name] = "Selecione uma opção válida.";
      }

      if (field.type === "number") {
        const number = Number(value);

        if (!Number.isFinite(number) || number < 0) {
          errors[field.name] =
            "Informe um número válido maior ou igual a zero.";
        } else if (
          field.name === "tenure" &&
          !Number.isInteger(number)
        ) {
          errors[field.name] =
            "Informe um número inteiro de meses.";
        }
      }
    }
  }

  if (
    values.PhoneService === "No" &&
    values.MultipleLines !== "No phone service"
  ) {
    errors.MultipleLines =
      "Sem telefone, selecione 'Sem serviço telefônico'.";
  }

  if (
    values.PhoneService === "Yes" &&
    values.MultipleLines === "No phone service"
  ) {
    errors.MultipleLines =
      "Selecione Sim ou Não para múltiplas linhas.";
  }

  for (const field of internetFields) {
    if (
      values.InternetService === "No" &&
      values[field] !== "No internet service"
    ) {
      errors[field] =
        "Sem internet, selecione 'Sem serviço de internet'.";
    }

    if (
      (values.InternetService === "DSL" ||
        values.InternetService === "Fiber optic") &&
      values[field] === "No internet service"
    ) {
      errors[field] =
        "Selecione Sim ou Não para este serviço.";
    }
  }

  return errors;
}

function toPredictRequest(
  values: FormValues,
): PredictRequest {
  return {
    gender: values.gender as PredictRequest["gender"],
    SeniorCitizen: Number(values.SeniorCitizen) as 0 | 1,
    Partner: values.Partner as PredictRequest["Partner"],
    Dependents: values.Dependents as PredictRequest["Dependents"],
    tenure: Number(values.tenure),
    PhoneService:
      values.PhoneService as PredictRequest["PhoneService"],
    MultipleLines:
      values.MultipleLines as PredictRequest["MultipleLines"],
    InternetService:
      values.InternetService as PredictRequest["InternetService"],
    OnlineSecurity:
      values.OnlineSecurity as PredictRequest["OnlineSecurity"],
    OnlineBackup:
      values.OnlineBackup as PredictRequest["OnlineBackup"],
    DeviceProtection:
      values.DeviceProtection as PredictRequest["DeviceProtection"],
    TechSupport:
      values.TechSupport as PredictRequest["TechSupport"],
    StreamingTV:
      values.StreamingTV as PredictRequest["StreamingTV"],
    StreamingMovies:
      values.StreamingMovies as PredictRequest["StreamingMovies"],
    Contract: values.Contract as PredictRequest["Contract"],
    PaperlessBilling:
      values.PaperlessBilling as PredictRequest["PaperlessBilling"],
    PaymentMethod:
      values.PaymentMethod as PredictRequest["PaymentMethod"],
    MonthlyCharges: Number(values.MonthlyCharges),
    TotalCharges: Number(values.TotalCharges),
  };
}

export function PredictionForm() {
  const [values, setValues] = useState<FormValues>({
    ...initialValues,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const {
    prediction,
    isLoading,
    error,
    predict,
    reset,
  } = useChurnPrediction();

  const errorCount = Object.values(errors).filter(
    Boolean,
  ).length;

  function handleChange(
    name: FieldName,
    value: string,
  ) {
    setValues((previous) =>
      updateDependentFields(previous, name, value),
    );

    setErrors((previous) => {
      const updated = { ...previous };
      delete updated[name];

      if (name === "PhoneService") {
        delete updated.MultipleLines;
      }

      if (name === "InternetService") {
        for (const field of internetFields) {
          delete updated[field];
        }
      }

      return updated;
    });

    // Evita exibir uma previsão calculada com dados antigos.
    reset();
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const validationErrors = validate(values);
    setErrors(validationErrors);

    const firstInvalidField = sections
      .flatMap((section) => section.fields)
      .find((field) => validationErrors[field.name]);

    if (firstInvalidField) {
      reset();

      const fieldElement = document.getElementById(
        `prediction-${firstInvalidField.name}`,
      );

      fieldElement?.focus();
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
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-8"
      >
        <div className="space-y-3">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
            Previsão de cancelamento
          </h2>

          <p className="max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Informe as características do cliente para
            estimar a probabilidade de cancelamento.
            Todos os campos são necessários para realizar
            a previsão, mas você pode preenchê-los
            livremente antes de calcular.
          </p>
        </div>

        {errorCount > 0 && (
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            <p className="font-semibold">
              Não foi possível validar o formulário.
            </p>
            <p className="mt-1">
              {errorCount === 1
                ? "Existe 1 campo que precisa de atenção."
                : `Existem ${errorCount} campos que precisam de atenção.`}
              {" "}Verifique os campos destacados abaixo.
            </p>
          </div>
        )}

        {sections.map((section, index) => (
          <fieldset
            key={section.title}
            className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 sm:p-6"
          >
            <legend className="px-2">
              <span className="flex flex-wrap items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                  {index + 1}
                </span>

                <span className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  {section.title}
                </span>
              </span>
            </legend>

            <p className="mb-6 mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
              {section.description}
            </p>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {section.fields.map((field) => {
                const fieldError = errors[field.name];
                const inputId = `prediction-${field.name}`;
                const hint = getFieldHint(field.name, values);
                const locked = isFieldLocked(field.name, values);

                const describedBy = [
                  fieldError ? `${inputId}-error` : null,
                  hint ? `${inputId}-hint` : null,
                ]
                  .filter(Boolean)
                  .join(" ") || undefined;

                const fieldClassName = [
                  "w-full rounded-lg border px-3 py-3 text-sm",
                  "text-zinc-900 outline-none transition-colors",
                  "dark:text-zinc-100",
                  "focus-visible:ring-2 focus-visible:ring-blue-500",
                  "disabled:cursor-not-allowed disabled:opacity-60",
                  fieldError
                    ? "border-red-500 bg-red-50/50 dark:bg-red-950/20"
                    : "border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900",
                ].join(" ");

                return (
                  <div
                    key={field.name}
                    className="flex min-w-0 flex-col gap-2"
                  >
                    <label
                      htmlFor={inputId}
                      className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
                    >
                      {field.label}
                    </label>

                    {field.options ? (
                      <select
                        id={inputId}
                        value={values[field.name]}
                        onChange={(event) =>
                          handleChange(
                            field.name,
                            event.target.value,
                          )
                        }
                        aria-invalid={Boolean(fieldError)}
                        aria-describedby={describedBy}
                        disabled={isLoading || locked}
                        className={fieldClassName}
                      >
                        <option value="">
                          Selecione uma opção
                        </option>

                        {field.options
                          .filter((option) => {
                            if (field.name === "MultipleLines") {
                              return (
                                option.value !== "No phone service" ||
                                values.PhoneService === "No"
                              );
                            }

                            if (isInternetField(field.name)) {
                              return (
                                option.value !== "No internet service" ||
                                values.InternetService === "No"
                              );
                            }

                            return true;
                          })
                          .map((option) => (
                            <option
                              key={option.value}
                              value={option.value}
                            >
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
                          handleChange(
                            field.name,
                            event.target.value,
                          )
                        }
                        placeholder="Informe o valor"
                        aria-invalid={Boolean(fieldError)}
                        aria-describedby={describedBy}
                        disabled={isLoading}
                        className={fieldClassName}
                      />
                    )}

                    {hint && (
                      <p
                        id={`${inputId}-hint`}
                        className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400"
                      >
                        {hint}
                      </p>
                    )}

                    {fieldError && (
                      <p
                        id={`${inputId}-error`}
                        className="text-sm text-red-600 dark:text-red-400"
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
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {isLoading && (
          <p
            role="status"
            className="text-sm text-blue-600 dark:text-blue-400"
          >
            Processando os dados e calculando a previsão...
          </p>
        )}

        {prediction && (
          <PredictionResult prediction={prediction} />
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading
              ? "Calculando previsão..."
              : "Calcular previsão"}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={isLoading}
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Limpar formulário
          </button>
        </div>
      </form>
    </div>
  );
}
