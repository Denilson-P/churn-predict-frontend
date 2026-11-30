
import { PredictionForm } from "@/components/prediction/PredictionForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-10 border-b border-zinc-200 pb-6 dark:border-zinc-800">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            Machine Learning
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Customer Churn Prediction
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Aplicação de Machine Learning para estimar a probabilidade de
            cancelamento de clientes com base em informações contratuais,
            serviços utilizados e histórico de faturamento.
          </p>
        </header>

        <PredictionForm />

        <footer className="mt-12 border-t border-zinc-200 pt-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          Desenvolvido com Next.js, FastAPI e Scikit-learn.
        </footer>
      </div>
    </main>
  );
}
