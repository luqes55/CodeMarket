import { notFound } from "next/navigation";

import PublicProfileHeader from "@/components/profile/PublicProfileHeader";
import PublicProfileInfo from "@/components/profile/PublicProfileInfo";
import PublicProfilePosts from "@/components/profile/PublicProfilePosts";

import { User } from "@/types/user";
import ProfileTabs from "@/components/profile/ProfileTabs";

interface PublicProfilePageProps {
  params: Promise<{
    username: string;
  }>;
}

async function getPublicProfile(
  username: string,
): Promise<User | null> {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3001/api";

  const response = await fetch(
    `${baseUrl.replace(/\/$/, "")}/users/public/${encodeURIComponent(username)}`,
    {
      cache: "no-store",
    },
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("No se pudo cargar el perfil.");
  }

  return response.json();
}

export default async function PublicProfilePage({
  params,
}: PublicProfilePageProps) {
  const { username } = await params;

  const user = await getPublicProfile(username);

  if (!user) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl">
        <PublicProfileHeader user={user} />

        <ProfileTabs user={user} isPublic />
      </div>
    </main>
  );
}