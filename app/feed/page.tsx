import Link from "next/link";
import { prisma } from "../../lib/db";

export default async function Feed({
  searchParams,
}: {
  searchParams: Promise<{ as?: string }>;
}) {
  const params = await searchParams;
  const username = params.as ?? "demo";

  const me = await prisma.user.findUnique({
    where: { username },
    include: { following: true },
  });

  const followeeIds = me ? me.following.map((f) => f.followeeId) : [];

  const logs = await prisma.logEntry.findMany({
    where: { userId: { in: followeeIds } },
    include: { movie: true, user: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <main style={{ padding: "2rem" }}>
      <p style={{ color: "#666" }}>
        You are: <strong>{username}</strong> &middot;{" "}
        <Link href={`/?as=${username}`}>Movies</Link> &middot;{" "}
        <Link href={`/profile?as=${username}`}>Profile</Link>
      </p>
      <h1>Your feed</h1>
      {followeeIds.length === 0 ? (
        <p>
          You&apos;re not following anyone yet. Visit someone&apos;s profile
          and follow them.
        </p>
      ) : logs.length === 0 ? (
        <p>The people you follow haven&apos;t logged anything yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {logs.map((log) => (
            <div
              key={log.id}
              style={{
                display: "flex",
                gap: "1rem",
                alignItems: "center",
                borderBottom: "1px solid #eee",
                paddingBottom: "1rem",
              }}
            >
              <img
                src={`https://image.tmdb.org/t/p/w200${log.movie.posterPath ?? ""}`}
                alt={log.movie.title}
                style={{ width: "60px", borderRadius: "4px" }}
              />
              <div>
                <p style={{ margin: 0 }}>
                  <strong>{log.user.username}</strong> logged{" "}
                  <strong>{log.movie.title}</strong>
                </p>
                <p style={{ margin: 0, fontSize: "1.2rem", color: "#f5a623" }}>
                  {log.rating
                    ? [1, 2, 3, 4, 5].map((n) => (
                        <span key={n}>{n <= log.rating! ? "★" : "☆"}</span>
                      ))
                    : <span style={{ fontSize: "0.8rem", color: "#999" }}>not rated</span>}
                </p>
                <p style={{ margin: 0, fontSize: "0.8rem", color: "#666" }}>
                  {log.createdAt.toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
