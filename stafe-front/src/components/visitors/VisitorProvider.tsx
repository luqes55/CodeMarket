"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import VisitorWelcomeModal from "./VisitorWelcomeModal";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:3001/api";

const VISITOR_STORAGE_KEY = "stafe_visitor_id";

export interface Visitor {
  visitorId: string;
  displayName: string;
  lastSeenAt: string;
  createdAt: string;
  updatedAt: string;
}

interface VisitorContextValue {
  visitor: Visitor | null;
  loading: boolean;
  needsRegistration: boolean;
  createVisitor: (displayName: string) => Promise<void>;
  dismissVisitorPrompt: () => void;
}

const VisitorContext =
  createContext<VisitorContextValue | undefined>(
    undefined,
  );

export function VisitorProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [visitor, setVisitor] =
    useState<Visitor | null>(null);

  const [loading, setLoading] = useState(true);

  const [needsRegistration, setNeedsRegistration] =
    useState(false);

  useEffect(() => {
    initializeVisitor();
  }, []);

  async function initializeVisitor() {
    try {
      const storedVisitorId =
        window.localStorage.getItem(
          VISITOR_STORAGE_KEY,
        );

      if (!storedVisitorId) {
        setNeedsRegistration(true);
        setLoading(false);
        return;
    }

      const response = await fetch(
        `${API_URL}/visitors/${storedVisitorId}`,
      );

      if (!response.ok) {
        window.localStorage.removeItem(
          VISITOR_STORAGE_KEY,
        );

        setNeedsRegistration(true);
        return;
      }

      const data: Visitor = await response.json();

      setVisitor(data);
      setNeedsRegistration(false);

      // Actualizar última visita
      await fetch(
        `${API_URL}/visitors/${storedVisitorId}/seen`,
        {
          method: "PATCH",
        },
      );
    } catch (error) {
      console.error(
        "Error inicializando visitante:",
        error,
      );

      setNeedsRegistration(true);
    } finally {
      setLoading(false);
    }
  }

  async function createVisitor(
    displayName: string,
  ) {
    const cleanName = displayName.trim();

    if (!cleanName) {
      throw new Error(
        "Debes ingresar un nombre.",
      );
    }

    const response = await fetch(
      `${API_URL}/visitors`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          displayName: cleanName,
        }),
      },
    );

    const data = await response.json().catch(
      () => null,
    );

    if (!response.ok) {
      throw new Error(
        data?.message ??
          "No se pudo crear el visitante.",
      );
    }

    window.localStorage.setItem(
      VISITOR_STORAGE_KEY,
      data.visitorId,
    );

    setVisitor(data);
    setNeedsRegistration(false);
  }

  function dismissVisitorPrompt() {
    setNeedsRegistration(false);
    }

  return (
    <VisitorContext.Provider
        value={{
        visitor,
        loading,
        needsRegistration,
        createVisitor,
        dismissVisitorPrompt,
        }}
    >
        {children}

        {!loading && (
        <VisitorWelcomeModal />
        )}
    </VisitorContext.Provider>
    );
}

export function useVisitor() {
  const context = useContext(VisitorContext);

  if (!context) {
    throw new Error(
      "useVisitor debe utilizarse dentro de VisitorProvider",
    );
  }

  return context;
}