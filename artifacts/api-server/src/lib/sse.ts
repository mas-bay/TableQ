import type { Response } from "express";

type SSEClient = {
  id: string;
  res: Response;
};

const clients: Set<SSEClient> = new Set();

export function addSSEClient(res: Response): SSEClient {
  const client: SSEClient = { id: Math.random().toString(36).slice(2), res };
  clients.add(client);
  return client;
}

export function removeSSEClient(client: SSEClient): void {
  clients.delete(client);
}

export function broadcastUpdate(): void {
  const payload = `data: ${JSON.stringify({ type: "update" })}\n\n`;
  for (const client of clients) {
    try {
      client.res.write(payload);
    } catch {
    }
  }
}
