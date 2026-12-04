import { fetchViteEnv } from "nitro/vite/runtime";

// Use the existing TanStack service, including src/server.ts's error handling.
export default function renderWorkerRequest({ req }: { req: Request }) {
  return fetchViteEnv("ssr", req);
}
