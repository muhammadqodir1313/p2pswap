import { useTranslation } from "@/lib/i18n";
import { usePeer } from "./data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UserRound } from "lucide-react";
export function Peer({
  uid,
  peer,
  skills = false,
}: {
  uid: string;
  peer: string;
  skills?: boolean;
}) {
  const { t } = useTranslation();
  const p = usePeer(uid, peer);
  const name = p.data?.name ?? (p.isPending ? t("redesign.copy.c15") : t("redesign.copy.c42"));
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span aria-hidden className="chat-avatar">
        {name.charAt(0)}
      </span>
      <span className="min-w-0">
        <strong className="block truncate">{name}</strong>
        {skills && (
          <small className="block truncate text-muted-foreground">
            {p.data?.teach.slice(0, 2).join(" · ")}
          </small>
        )}
      </span>
    </span>
  );
}
export function PeerProfile({ uid, peer }: { uid: string; peer: string }) {
  const { t } = useTranslation();
  const p = usePeer(uid, peer);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("redesign.copy.c43")}>
          <UserRound />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{p.data?.name ?? t("redesign.copy.c44")}</DialogTitle>
          <DialogDescription>{p.data?.bio || t("redesign.copy.c45")}</DialogDescription>
        </DialogHeader>
        {p.isError ? (
          <p role="alert">{t("redesign.copy.c46")}</p>
        ) : (
          <>
            <p>
              <strong>{t("redesign.copy.c47")}</strong>
              <br />
              {p.data?.teach.join(", ") || t("redesign.copy.c49")}
            </p>
            <p>
              <strong>{t("redesign.copy.c48")}</strong>
              <br />
              {p.data?.learn.join(", ") || t("redesign.copy.c49")}
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
