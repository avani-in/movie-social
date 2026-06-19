import Link from "next/link";
import { prisma } from "../../lib/db";
import FollowButton from "../follow-button";

export default async function Profile({
  searchParams,
}: {
  searchParams: Promise<{ as?: string; viewer?: string }>;
}) {
  const params = await searchParams;
  const username = params.as ?? "demo";
  const viewer = params.viewer;

  const profileUser = await prisma.user.findUnique({
    where: { username },
  });

  let alreadyFollowing = false;
  if (viewer && profileUser && viewer !== username) {
    const viewerUser = await prisma.user.findUnique({
      where: { username: viewer },
    });
    if (viewerUser) {
      const existing = await prisma.follow.findUnique({
        where: {
          followerId_followeeId: {
            followerId: viewerUser.id,
            followeeId: profileUser.id,
          },
        },
      });
      alreadyFollowing = !!existing;
    }
  }

  const logs = await prisma.logEntry.findMany({
    where: { user: { username } },
    include: { movie: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main style={{ padding: "2rem" }}>
      <p style={{ color: "#666" }}>
        <Link href={viewer ? `/?as=${viewer}` : "/"}>&larr; Back to movies</Link>
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <h1>Movies logged by {username}</h1>
        {viewer && viewer !== username && (
          <FollowButton
            viewer={viewer}
            target={username}
            initiallyFollowing={alreadyFollowing}
          />
        )}
      </div>
      {logs.length === 0 ? (
        <p>No movies logged yet.</p>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
          {logs.map((log) => (
            <div key={log.id} style={{ width: "150px" }}>
              <img
                src={`https://image.tmdb.org/t/p/w200${log.movie.posterPath}`}
                alt={log.movie.title}
                style={{ width: "100%", borderRadius: "8px" }}
              />
              <p>{log.movie.title}</p>
              <p style={{ fontSize: "0.8rem", color: "#666" }}>
                Logged {log.createdAt.toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
