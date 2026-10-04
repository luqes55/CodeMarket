"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import {
Bell,
Check,
Loader2,
} from "lucide-react";

import { apiFetch } from "@/lib/api";

interface NotificationActor {
_id: string;
name?: string;
username?: string;
avatar?: {
url?: string;
};
}

interface Notification {
_id: string;
type:
| "COMMENT"
| "COMMENT_REPLY"
| "LIKE"
| "ADMIN"
| "PROMOTION";
title: string;
message: string;
read: boolean;
createdAt: string;
post?: string;
comment?: string;
actorUser?: NotificationActor;
actorVisitorId?: string;
}

export default function NotificationsPage() {
const { isLoaded, getToken } = useAuth();
const router = useRouter();

const [notifications, setNotifications] =
useState<Notification[]>([]);

const [loading, setLoading] = useState(true);
const [markingAll, setMarkingAll] = useState(false);

useEffect(() => {
if (!isLoaded) {
return;
}

loadNotifications();


}, [isLoaded]);

async function loadNotifications() {
try {
setLoading(true);


  const token = await getToken();

  const data = await apiFetch<Notification[]>(
    token,
    "/notifications",
  );

  setNotifications(data);
} catch (error) {
  console.error(
    "Error cargando las notificaciones:",
    error,
  );
} finally {
  setLoading(false);
}

}

async function markAsRead(
notification: Notification,
) {
try {
const token = await getToken();

  if (!notification.read) {
    await apiFetch(
      token,
      `/notifications/${notification._id}/read`,
      {
        method: "PATCH",
      },
    );

    setNotifications((current) =>
      current.map((item) =>
        item._id === notification._id
          ? {
              ...item,
              read: true,
            }
          : item,
      ),
    );
  }

  if (notification.post) {
    router.push(
      `/post/${notification.post}`,
    );
  }
} catch (error) {
  console.error(
    "Error procesando la notificación:",
    error,
  );
}

}

async function markAllAsRead() {
try {
setMarkingAll(true);


  const token = await getToken();

  await apiFetch(
    token,
    "/notifications/read-all",
    {
      method: "PATCH",
    },
  );

  setNotifications((current) =>
    current.map((notification) => ({
      ...notification,
      read: true,
    })),
  );
} catch (error) {
  console.error(
    "Error marcando todas las notificaciones:",
    error,
  );
} finally {
  setMarkingAll(false);
}


}

function formatDate(date: string) {
return new Intl.DateTimeFormat("es-CO", {
dateStyle: "medium",
timeStyle: "short",
}).format(new Date(date));
}

const unreadCount = notifications.filter(
(notification) => !notification.read,
).length;

return ( <main className="mx-auto w-full max-w-[700px] px-4 py-6 pb-24">
{/* Header */} <div className="mb-6 flex items-center justify-between gap-4"> <div> <h1 className="text-2xl font-bold text-neutral-900">
Notificaciones </h1>

      <p className="mt-1 text-sm text-neutral-500">
        Mantente al día con la actividad de tus
        publicaciones.
      </p>
    </div>

    {unreadCount > 0 && (
      <button
        type="button"
        onClick={markAllAsRead}
        disabled={markingAll}
        className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {markingAll ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Check className="size-4" />
        )}

        <span className="hidden sm:inline">
          Marcar todo como leído
        </span>
      </button>
    )}
  </div>

  {/* Loading */}
  {loading ? (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="size-6 animate-spin text-neutral-400" />
    </div>
  ) : notifications.length === 0 ? (
    /* Empty state */
    <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-neutral-100">
        <Bell className="size-7 text-neutral-400" />
      </div>

      <h2 className="text-base font-semibold text-neutral-900">
        No tienes notificaciones
      </h2>

      <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-500">
        Cuando alguien interactúe con tus
        publicaciones, aparecerá aquí.
      </p>
    </div>
  ) : (
    /* Notifications */
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      {notifications.map((notification) => (
        <button
          key={notification._id}
          type="button"
          onClick={() =>
            markAsRead(notification)
          }
          className={`flex w-full gap-3 border-b border-neutral-100 px-4 py-4 text-left transition last:border-b-0 hover:bg-neutral-50 ${
            notification.read
              ? "bg-white"
              : "bg-orange-50/50"
          }`}
        >
          {/* Actor avatar */}
          {notification.actorUser?.avatar?.url ? (
            <img
              src={
                notification.actorUser.avatar.url
              }
              alt={
                notification.actorUser.name ||
                "Usuario"
              }
              className="size-10 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-100">
              <Bell className="size-5 text-neutral-500" />
            </div>
          )}

          {/* Content */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-neutral-900">
                {notification.title}
              </p>

              {!notification.read && (
                <span className="mt-1 size-2 shrink-0 rounded-full bg-[#f15a24]" />
              )}
            </div>

            <p className="mt-1 text-sm text-neutral-600">
              {notification.message}
            </p>

            <p className="mt-1 text-xs text-neutral-400">
              {formatDate(
                notification.createdAt,
              )}
            </p>
          </div>
        </button>
      ))}
    </div>
  )}
</main>

)}

