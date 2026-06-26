import Link from "next/link";
import MovieCard from "./movie-card";
import { prisma } from "../lib/db";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ as?: string }>;
}) {
  const params = await searchParams;
  const username = params.as ?? "demo";

  const myLogs = await prisma.logEntry.findMany({
    where: { user: { username } },
    include: { movie: true },
  });

  const apiKey = process.env.TMDB_API_KEY;
  const res = await fetch(
    `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}`
  );
  const data = await res.json();
  const movies = data.results;

  return (
    <main style={{ padding: "2rem" }}>
      <p style={{ color: "#666" }}>
        You are: <strong>{username}</strong> &middot;{" "}
        <Link href={`/profile?as=${username}`}>View profile</Link>
      </p>
      <h1>Popular movies</h1>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        {movies.map((movie: any) => {
          const existingLog = myLogs.find(
            (log) => log.movie.tmdbId === movie.id
          );
          return (
            <MovieCard
              key={movie.id}
              username={username}
              tmdbId={movie.id}
              title={movie.title}
              posterPath={movie.poster_path}
              initialRating={existingLog?.rating ?? 0}
              initialLogId={existingLog?.id ?? null}
            />
          );
        })}
      </div>
    </main>
  );
}
