import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/lib/i18n";
import { chatWorkspaceEnabled } from "@/lib/firebase";
import type { LearningPeerSkill } from "@/lib/learning-peer-skill";
import { chatEntryState } from "@/lib/chat-entry";
import { resolveChatEntry } from "./entry-data";
import type { ReactNode } from "react";
import { Directory, useDirectoryData, useDirectory } from "./data";
import { Link } from "@tanstack/react-router";

import type { ProfileWithSkills } from "@/lib/peerswap";
import { Button } from "@/components/ui/button";

export function ChatDirectory({ uid, children }: { uid: string; children: ReactNode }) {
  const cache = useQueryClient();
  useEffect(
    () => () => {
      cache.removeQueries({
        predicate: (q) =>
          ["chat-entry", "chat-entry-state", "chat-peer", "chat-draft"].includes(
            String(q.queryKey[0]),
          ) && q.queryKey[1] === uid,
      });
    },
    [cache, uid],
  );
  return <Directory.Provider value={useDirectoryData(uid)}>{children}</Directory.Provider>;
}
export function ChatEntry({
  profile,
  learningSkill,
}: {
  profile: Pick<ProfileWithSkills, "id" | "is_active" | "is_demo">;
  learningSkill?: LearningPeerSkill | undefined;
}) {
  const d = useDirectory();
  const { t } = useTranslation();
  const revision = d
    ? JSON.stringify([
        d.chats.rows.filter((c) => c.peerUid === profile.id).map((c) => c.id),
        d.incoming.rows.filter((r) => r.senderId === profile.id).map((r) => [r.id, r.status]),
        d.outgoing.rows.filter((r) => r.recipientId === profile.id).map((r) => [r.id, r.status]),
      ])
    : "";
  const previous = useRef(revision);
  const pair = useQuery({
    queryKey: ["chat-entry-state", d?.uid, profile.id],
    queryFn: () => resolveChatEntry(d!.uid, profile.id),
    enabled:
      !!d && chatWorkspaceEnabled && d.uid !== profile.id && profile.is_active && !profile.is_demo,
    staleTime: 15000,
    refetchOnMount: "always",
  });
  const { refetch } = pair;
  useEffect(() => {
    if (previous.current !== revision) {
      previous.current = revision;
      void refetch();
    }
  }, [revision, refetch]);
  const state = chatEntryState({
    enabled: chatWorkspaceEnabled && !!d,
    self: d?.uid === profile.id,
    eligible: profile.is_active && !profile.is_demo,
    loading: pair.isPending || pair.isFetching,
    error: pair.isError,
    blocked: pair.data?.blocked === true,
    conversation: pair.data?.chat,
    incoming: pair.data?.incoming,
    outgoing: pair.data?.outgoing,
  });
  if (state === "error")
    return (
      <Button variant="outline" onClick={() => void pair.refetch()}>
        {t("requests.error")}
      </Button>
    );
  if (["unavailable", "loading", "blocked"].includes(state))
    return (
      <Button disabled variant="secondary" className="w-full">
        {t("requests." + state)}
      </Button>
    );
  const request = pair.data?.incoming ?? pair.data?.outgoing;
  return (
    <Button asChild className="w-full">
      <Link
        to="/chats"
        search={
          pair.data?.chat
            ? { conversation: pair.data.chat }
            : request
              ? { tab: "requests", request }
              : { peer: profile.id, ...(learningSkill ? { skill: learningSkill } : {}) }
        }
      >
        {t("requests." + state)}
      </Link>
    </Button>
  );
}
