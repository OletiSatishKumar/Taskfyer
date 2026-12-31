"use client";
import { useUserContext } from "@/context/userContext";
import { API } from "@/utils/api";
import { ProjectEvent } from "@/utils/types";
import axios from "axios";
import React, { createContext, useCallback, useContext, useEffect, useRef } from "react";

type Listener = (event: ProjectEvent) => void;

const EventsContext = createContext<(listener: Listener) => () => void>(
  () => () => {}
);

// one live connection per tab, shared by everything that needs updates
export function EventsProvider({ children }: { children: React.ReactNode }) {
  const userId = useUserContext().user._id;
  const listeners = useRef(new Set<Listener>());

  const listen = useCallback((listener: Listener) => {
    listeners.current.add(listener);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (!userId) return;
    let stream: EventSource;
    let retry: ReturnType<typeof setTimeout>;
    const emit = (event: ProjectEvent) =>
      listeners.current.forEach((listener) => listener(event));

    // the password changed or the account was removed. The device that made the
    // change gets a new cookie in that reply, so wait for it before asking
    const checkSession = () => {
      setTimeout(() => {
        axios.get(`${API}/user`).catch((error) => {
          if (error.response?.status === 401) window.location.assign("/login");
        });
      }, 1500);
    };

    const connect = () => {
      stream = new EventSource(`${API}/events`, { withCredentials: true });
      stream.onopen = () => emit({ type: "connected" });
      stream.onmessage = (e) => {
        const event = JSON.parse(e.data);
        if (event.type === "signout") return checkSession();
        emit(event);
      };
      stream.onerror = () => {
        // the browser retries by itself unless the server refused
        if (stream.readyState === EventSource.CLOSED) {
          retry = setTimeout(connect, 5000);
        }
      };
    };
    connect();

    return () => {
      clearTimeout(retry);
      stream.close();
    };
  }, [userId]);

  return <EventsContext.Provider value={listen}>{children}</EventsContext.Provider>;
}

export const useEvents = () => useContext(EventsContext);
