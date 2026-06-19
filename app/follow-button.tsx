"use client";

import { useState } from "react";
import { followUser, unfollowUser } from "./actions";

export default function FollowButton({
  viewer,
  target,
  initiallyFollowing,
}: {
  viewer: string;
  target: string;
  initiallyFollowing: boolean;
}) {
  const [following, setFollowing] = useState(initiallyFollowing);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    if (following) {
      await unfollowUser(viewer, target);
      setFollowing(false);
    } else {
      await followUser(viewer, target);
      setFollowing(true);
    }
    setBusy(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      style={{
        padding: "0.5rem 1rem",
        borderRadius: "8px",
        border: "1px solid #888",
        cursor: "pointer",
        background: following ? "#eee" : "#0070f3",
        color: following ? "#333" : "white",
      }}
    >
      {busy ? "..." : following ? "Following ✓" : `Follow ${target}`}
    </button>
  );
}
