import { prisma } from "./db";

export async function getOrCreateUser(username: string) {
  return prisma.user.upsert({
    where: { username },
    update: {},
    create: {
      username,
      email: `${username}@example.com`,
      displayName: username,
    },
  });
}
