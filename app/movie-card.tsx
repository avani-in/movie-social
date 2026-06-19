"use client";

import { useState } from "react";
import { logMovie } from "./actions";

export default function MovieCard({
  username,
  tmdbId,
  title,
  posterPath,
}: {
  username: string;
  tmdbId: number;
  title: string;
  posterPath: string;
}) {
  const [saving, setSaving] = useState(false);
  const [logged, setLogged] = useState(false);

  async function handleClick() {
    setSaving(true);
    await logMovie(username, tmdbId, title, posterPath);
    setSaving(false);
    setLogged(true);
  }

  return (
    <button
      onClick={handleClick}
      disabled={saving || logged}
      style={{
        border: "none",
        background: "none",
        padding: 0,
        cursor: "pointer",
        width: "150px",
        textAlign: "center",
      }}
    >
      <img
        src={`https://image.tmdb.org/t/p/w200${posterPath}`}
        alt={title}
        style={{ width: "100%", borderRadius: "8px", opacity: logged ? 0.5 : 1 }}
      />
      <p>{logged ? "Logged!" : saving ? "Saving..." : title}</p>
    </button>
  );
}
