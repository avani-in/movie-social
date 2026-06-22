"use server";

import { prisma } from "../lib/db";
import { getOrCreateUser } from "../lib/users";
import { revalidatePath } from "next/cache";

export async function logMovie(
  username: string,
  tmdbId: number,
  title: string,
  posterPath: string
) {
  const user = await getOrCreateUser(username);

  const movie = await prisma.movie.upsert({
    where: { tmdbId },
    update: {},
    create: { tmdbId, title, posterPath },
  });

  const log = await prisma.logEntry.create({
    data: { userId: user.id, movieId: movie.id },
  });

  return log.id;
}

export async function rateMovie(logId: string, rating: number) {
  await prisma.logEntry.update({
    where: { id: logId },
    data: { rating: rating },
  });

  revalidatePath("/profile");
}

export async function followUser(followerName: string, followeeName: string) {
  if (followerName === followeeName) return;

  const follower = await getOrCreateUser(followerName);
  const followee = await getOrCreateUser(followeeName);

  await prisma.follow.upsert({
    where: {
      followerId_followeeId: {
        followerId: follower.id,
        followeeId: followee.id,
      },
    },
    update: {},
    create: { followerId: follower.id, followeeId: followee.id },
  });

  revalidatePath(`/profile`);
}

export async function unfollowUser(followerName: string, followeeName: string) {
  const follower = await getOrCreateUser(followerName);
  const followee = await getOrCreateUser(followeeName);

  await prisma.follow.deleteMany({
    where: { followerId: follower.id, followeeId: followee.id },
  });

  revalidatePath(`/profile`);
}
