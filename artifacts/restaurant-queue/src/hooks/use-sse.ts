import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function useRealtimeEvents() {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let es: EventSource | null = null;
    let reconnectTimeout: ReturnType<typeof setTimeout>;

    const connect = () => {
      es = new EventSource("/api/events");
      
      es.onopen = () => {
        setConnected(true);
      };

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "update") {
            // Invalidate all relevant queries when queue changes
            queryClient.invalidateQueries({ queryKey: ["/api/queues"] });
            queryClient.invalidateQueries({ queryKey: ["/api/queues/summary"] });
            queryClient.invalidateQueries({ queryKey: ["/api/table-types"] });
          }
        } catch (err) {
          console.error("Failed to parse SSE message", err);
        }
      };

      es.onerror = () => {
        setConnected(false);
        es?.close();
        reconnectTimeout = setTimeout(connect, 3000);
      };
    };

    connect();

    return () => {
      es?.close();
      clearTimeout(reconnectTimeout);
    };
  }, [queryClient]);

  return { connected };
}
