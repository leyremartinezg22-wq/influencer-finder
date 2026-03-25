"use client";

import { FormEvent, useState } from "react";

type Influencer = {
  username: string;
  followers: string;
  bio: string;
  email: string;
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<Influencer[]>([]);
  const [error, setError] = useState("");

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    setIsLoading(true);
    setResults([]);
    setError("");

    try {
      const start = Date.now();
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: trimmedQuery }),
      });

      const data = (await response.json()) as {
        influencers?: Influencer[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? "No se pudo completar la busqueda.");
      }

      const elapsed = Date.now() - start;
      const waitTime = Math.max(2000 - elapsed, 0);
      await new Promise((resolve) => setTimeout(resolve, waitTime));

      setResults(data.influencers ?? []);
    } catch (fetchError) {
      const message =
        fetchError instanceof Error
          ? fetchError.message
          : "Ocurrio un error inesperado.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
      <main className="mx-auto w-full max-w-6xl">
        <section className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Encuentra Micro-Influencers de Nicho con IA
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            Descubre perfiles altamente relevantes para tu marca usando busqueda semantica y resultados listos para prospeccion.
          </p>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex w-full flex-col gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200 sm:flex-row sm:p-4"
          >
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ej: fitness femenino, nutricion vegana, SaaS para pymes..."
              className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-base"
              aria-label="Buscar influencers por nicho"
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 px-6 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              Buscar Influencers
            </button>
          </form>
        </section>

        <section className="mt-10">
          {isLoading ? (
            <div className="flex min-h-40 items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            </div>
          ) : error ? (
            <div className="mx-auto max-w-xl rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-center text-sm text-red-700">
              {error}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((influencer) => (
                <article
                  key={influencer.username}
                  className="rounded-2xl bg-white p-6 shadow-md ring-1 ring-gray-100"
                >
                  <h2 className="text-lg font-semibold text-slate-900">
                    {influencer.username}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-slate-500">
                    Seguidores: {influencer.followers}
                  </p>
                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {influencer.bio}
                  </p>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      className="inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                    >
                      Ver Email
                    </button>
                    <span className="truncate text-sm text-slate-500">
                      {influencer.email}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
