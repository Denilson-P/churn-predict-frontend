
import type { PredictResponse } from "@/types/prediction";

interface PredictionResultProps {
  prediction: PredictResponse;
}

export function PredictionResult({
  prediction,
}: PredictionResultProps) {
  const probability = Math.min(
    100,
    Math.max(0, prediction.churn_probability * 100),
  );

  const isHighRisk = prediction.churn_prediction === 1;

  const formattedProbability = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(probability);

  const classification = isHighRisk
    ? "Maior risco de cancelamento"
    : "Menor risco de cancelamento";

  const description = isHighRisk
    ? "O modelo classificou este perfil como de maior risco de cancelamento."
    : "O modelo classificou este perfil como de menor risco de cancelamento.";

  const riskStyles = isHighRisk
    ? {
        badge:
          "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        bar: "bg-amber-500",
      }
    : {
        badge:
          "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        bar: "bg-emerald-500",
      };

  return (
    <section
      aria-labelledby="prediction-result-title"
      aria-live="polite"
      className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2
          id="prediction-result-title"
          className="text-xl font-semibold text-zinc-900 dark:text-zinc-100"
        >
          Resultado da previsão
        </h2>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${riskStyles.badge}`}
        >
          {isHighRisk ? "Maior risco" : "Menor risco"}
        </span>
      </div>

      <div className="mt-8">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Probabilidade estimada de cancelamento
        </p>

        <p className="mt-2 text-4xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
          {formattedProbability}%
        </p>

        <div
          role="progressbar"
          aria-label="Probabilidade estimada de cancelamento"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={probability}
          aria-valuetext={`${formattedProbability}%`}
          className="mt-5 h-3 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${riskStyles.bar}`}
            style={{ width: `${probability}%` }}
          />
        </div>

        <div className="mt-6 space-y-2">
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
            {classification}
          </p>

          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-8 border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          Esta previsão é uma estimativa estatística baseada nos dados
          informados. Ela não representa uma certeza de cancelamento
          e não deve ser interpretada como uma decisão definitiva.
        </p>
      </div>
    </section>
  );
}
