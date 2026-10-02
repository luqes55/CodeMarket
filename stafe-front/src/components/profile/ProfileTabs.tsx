
"use client";

import { useState } from "react";
import { User } from "@/types/user";

import ProfileInfo from "@/components/profile/ProfileInfo";
import ProfilePosts from "@/components/profile/ProfilePosts";
import PublicProfilePosts from "@/components/profile/PublicProfilePosts";
import ProfileSavedPosts from "@/components/profile/ProfileSavedPosts";

interface ProfileTabsProps {
  user: User;
  isPublic?: boolean;
}

type ProfileTab = "posts" | "saved" | "info";

export default function ProfileTabs({
  user,
  isPublic = false,
}: ProfileTabsProps) {
  const [activeTab, setActiveTab] =
    useState<ProfileTab>("posts");

  return (
    <div className="mt-6">
      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          type="button"
          onClick={() => setActiveTab("posts")}
          className={`flex-1 py-3 text-sm font-semibold transition ${
            activeTab === "posts"
              ? "border-b-2 border-black text-black"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          Publicaciones
        </button>

        {/* Guardadas:
            Solo aparece en el perfil propio.
            Los perfiles públicos no tienen esta opción. */}
        {!isPublic && (
          <button
            type="button"
            onClick={() => setActiveTab("saved")}
            className={`flex-1 py-3 text-sm font-semibold transition ${
              activeTab === "saved"
                ? "border-b-2 border-black text-black"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Guardadas
          </button>
        )}

        <button
          type="button"
          onClick={() => setActiveTab("info")}
          className={`flex-1 py-3 text-sm font-semibold transition ${
            activeTab === "info"
              ? "border-b-2 border-black text-black"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          Información
        </button>
      </div>

      {/* Contenido */}
      {activeTab === "posts" ? (
        isPublic ? (
          <PublicProfilePosts user={user} />
        ) : (
          <ProfilePosts user={user} />
        )
      ) : activeTab === "saved" && !isPublic ? (
        <ProfileSavedPosts />
      ) : (
        <ProfileInfo user={user} />
      )}
    </div>
  );
}
