"use client";

import { useState } from "react";
import { logMovie, rateMovie } from "./actions";

export default function MovieCard({
  username,
  tmdbId,
  title,
  posterPath,
  initialRating,
  initialLogId,
}: {
  username: string;
  tmdbId: number;
  title: string;
  posterPath: string;
  initialRating: number;
  initialLogId: string | null;
}) {
  const [saving, setSaving] = useState(false);
  const [logged, setLogged] = useState(initialLogId !== null);
  const [logId, setLogId] = useState<string | null>(initialLogId);
  const [rating, setRating] = useState(initialRating);

  async function handleClick() {
    setSaving(true);
    const newLogId = await logMovie(username, tmdbId, title, posterPath);
    setSaving(false);
    setLogged(true);
    setLogId(newLogId);
  }

  async function handleRate(stars: number) {
    setRating(stars);
    await rateMovie(logId!, stars);
  }

  return (
    <div style={{ width: "150px", textAlign: "center" }}>
      <button
        onClick={handleClick}
        disabled={saving || logged}
        style={{
          border: "none",
          background: "none",
          padding: 0,
          cursor: logged ? "default" : "pointer",
          width: "100%",
        }}
      >
        <img
          src={`https://image.tmdb.org/t/p/w200${posterPath}`}
          alt={title}
          style={{ width: "100%", borderRadius: "8px", opacity: logged ? 0.5 : 1 }}
        />
        <p>{logged ? "Logged!" : saving ? "Saving..." : title}</p>
      </button>
      {logged && (
        <div>
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              onClick={() => handleRate(n)}
              style={{ cursor: "pointer", fontSize: "1.5rem" }}
            >
              {n <= rating ? "★" : "☆"}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
