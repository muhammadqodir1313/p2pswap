import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { RealtimeSessionChat } from "@/components/RealtimeSessionChat";

type SessionChatModalProps = {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
  userId: string;
  userName: string;
  partnerId: string;
  partnerName: string;
  skillName: string;
  scheduledTime?: string;
  onOpenVideoCall: () => void;
  onReschedule?: () => void;
};

export function SessionChatModal({
  isOpen,
  onClose,
  sessionId,
  userId,
  userName,
  partnerId,
  partnerName,
  skillName,
  scheduledTime,
  onOpenVideoCall,
  onReschedule: _onReschedule,
}: SessionChatModalProps) {
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        onEscapeKeyDown={(event) => {
          // Dialog's document capture listener runs before the drawer's bubbling handler.
          // Let Escape close the focused drawer first without dismissing both layers.
          if (event.target instanceof HTMLElement && event.target.closest("[data-chat-logistics]"))
            event.preventDefault();
        }}
        className="max-w-2xl p-0 overflow-hidden bg-card border-border h-[620px] max-h-[92vh] sm:rounded-xl [&_[data-chat-header]]:pr-14"
      >
        <DialogTitle className="sr-only">Suhbat — {partnerName}</DialogTitle>
        <DialogDescription className="sr-only">
          Mashg‘ulot bo‘yicha xabarlar va vaqt kelishuvlari.
        </DialogDescription>
        <RealtimeSessionChat
          sessionId={sessionId}
          userId={userId}
          userName={userName}
          partnerId={partnerId}
          partnerName={partnerName}
          skillName={skillName}
          scheduledTime={scheduledTime}
          onOpenVideoCall={onOpenVideoCall}
          className="border-none rounded-none h-full"
        />
      </DialogContent>
    </Dialog>
  );
}
