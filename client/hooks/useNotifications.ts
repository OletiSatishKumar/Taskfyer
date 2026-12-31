"use client";
import { useEvents } from "@/context/eventsContext";
import { API } from "@/utils/api";
import { Notification } from "@/utils/types";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";

const CHANGED = "notifications-read";

export default function useNotifications() {
  const listen = useEvents();
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/notifications`);
      setItems(res.data.items);
      setUnread(res.data.unread);
    } catch (error) {
      console.log("Error getting notifications", error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    window.addEventListener(CHANGED, load);
    const stop = listen((event) => {
      if (event.type === "connected" || event.type === "notification") load();
    });
    return () => {
      window.removeEventListener(CHANGED, load);
      stop();
    };
  }, [listen, load]);

  const read = async (path: string) => {
    await axios.post(`${API}/notifications/${path}`).catch(console.log);
    window.dispatchEvent(new Event(CHANGED));
  };

  return { items, unread, loading, read };
}
