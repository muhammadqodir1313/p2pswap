import { useListMotion, prefersReducedMotion } from "@/lib/motion";
import { useState, useEffect, useRef, useId } from "react";
import {
  Send,
  Video,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  Sparkles,
  MessageSquare,
  HelpCircle,
  FileText,
  User,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { toDateInput as localDate } from "@/lib/calendar";

import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createSessionChannel,
  subscribeSessionMessages,
  sendSessionChatMessage,
  updateSessionChatMessage,
  type ChatMessage,
  type LogisticsProposal,
} from "@/lib/session-room";

export type RealtimeSessionChatProps = {
  sessionId: string;
  userId: string;
  userName: string;
  partnerId: string;
  partnerName: string;
  partnerAvatar?: string | null | undefined;
  skillName: string;
  scheduledTime?: string | undefined;
  onOpenVideoCall?: (() => void) | undefined;
  onLogisticsConfirmed?:
    ((details: { date: string; time: string; platform: string }) => void) | undefined;
  className?: string | undefined;
  showHeader?: boolean | undefined;
};

const LOGISTICS_QUICK_CHIPS = [
  "Bugun soat 19:00 ma'qulmi? ⏰",
  "Ertaga dars o‘tsak qulayroqmi? 📅",
  "Video xonaga kirdim, ulaning 📹",
  "Mikrofon va kamera tayyormi? 🎙️",
  "Mavzu rejasini belgilab olamizmi? 📝",
  "Rahmat, darsga tayyorman! 👍",
];

const PLATFORM_LABELS: Record<string, string> = {
  peerswap: "PeerSwap Video (platforma ichida)",
  google_meet: "Google Meet",
  zoom: "Zoom",
  telegram: "Telegram qo‘ng‘iroq",
  offline: "Yuzma-yuz uchrashuv",
};

export function RealtimeSessionChat({
  sessionId,
  userId,
  userName,
  partnerId: _partnerId,
  partnerName,
  partnerAvatar: _partnerAvatar,
  skillName,
  scheduledTime,
  onOpenVideoCall,
  onLogisticsConfirmed,
  className = "",
  showHeader = true,
}: RealtimeSessionChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [inputText, setInputText] = useState("");
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [showLogisticsDrawer, setShowLogisticsDrawer] = useState(false);
  const logisticsId = useId();
  const logisticsTrigger = useRef<HTMLButtonElement | null>(null);
  const closeLogistics = () => {
    setShowLogisticsDrawer(false);
    logisticsTrigger.current?.focus({ preventScroll: true });
  };

  // Logistics builder form
  const [proposalDate, setProposalDate] = useState("");
  const [proposalTime, setProposalTime] = useState("19:00");
  const [proposalPlatform, setProposalPlatform] = useState<
    "peerswap" | "google_meet" | "zoom" | "telegram" | "offline"
  >("peerswap");
  const [proposalAgenda, setProposalAgenda] = useState("");

  const messageList = useListMotion<HTMLDivElement>(messages.map((message) => message.id));
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const channelRef = useRef<ReturnType<typeof createSessionChannel> | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const sendInFlight = useRef(false);
  const pendingMessage = useRef<{ text: string; id: string } | null>(null);

  // Initialize and load chat via real-time Firestore onSnapshot
  useEffect(() => {
    setLoading(true);
    setError(null);

    // 1. Subscribe to persistent messages in Firestore
    const unsubscribeMessages = subscribeSessionMessages(
      sessionId,
      (firestoreMsgs) => {
        setMessages(firestoreMsgs);
        setLoading(false);
      },
      (err) => {
        const isForbidden =
          err.message.includes("permission-denied") ||
          err.message.includes("Missing or insufficient permissions");
        setError(
          isForbidden
            ? "Ruxsat cheklangan: siz ushbu dars ishtirokchisi emassiz."
            : "Xabarlarni yuklashda xatolik yuz berdi. Qayta urinib ko‘ring.",
        );
        setLoading(false);
      },
    );

    // 2. Ephemeral channel for typing indicators
    const channel = createSessionChannel(sessionId, {
      onTyping: (payload) => {
        if (payload.userId !== userId) {
          setPartnerTyping(payload.isTyping);
        }
      },
    });

    channelRef.current = channel;

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      unsubscribeMessages();
      channel.unsubscribe();
    };
  }, [sessionId, userId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
  }, [messages, partnerTyping]);

  // Handle typing broadcast
  const handleInputChange = (val: string) => {
    setInputText(val);

    if (channelRef.current) {
      channelRef.current.sendTyping({
        userId,
        userName,
        isTyping: true,
      });

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        channelRef.current?.sendTyping({
          userId,
          userName,
          isTyping: false,
        });
      }, 1800);
    }
  };

  // Send simple message to Firestore
  const handleSendMessage = async (textToSend?: string) => {
    const body = (textToSend ?? inputText).trim();
    if (!body || sending || sendInFlight.current) return;
    if (!navigator.onLine) {
      toast.error(
        "Internet aloqasi yo‘q. Xabaringiz saqlanib turibdi — aloqa qaytganda qayta yuboring.",
      );
      return;
    }

    sendInFlight.current = true;
    setSending(true);
    if (pendingMessage.current?.text !== body)
      pendingMessage.current = { text: body, id: crypto.randomUUID() };

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    channelRef.current?.sendTyping({ userId, userName, isTyping: false });

    try {
      await sendSessionChatMessage(sessionId, {
        sessionId,
        senderId: userId,
        senderName: userName,
        text: body,
        type: "message",
        messageId: pendingMessage.current!.id,
      });
      pendingMessage.current = null;
      if (!textToSend) setInputText("");
    } catch (err: unknown) {
      // Restore input text so user can retry safely
      if (!textToSend) {
        setInputText(body);
      }
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Xabarni yuborib bo‘lmadi: ${msg}`);
    } finally {
      sendInFlight.current = false;
      setSending(false);
    }
  };

  // Send structured logistics proposal to Firestore
  const handleSendLogisticsProposal = async () => {
    if (sending) return;
    const today = localDate(new Date());
    const dateStr = proposalDate.trim() || today;
    const timeStr = proposalTime.trim() || "19:00";
    const platformLabel = PLATFORM_LABELS[proposalPlatform] || proposalPlatform;

    const proposal: LogisticsProposal = {
      proposedDate: dateStr,
      proposedTime: timeStr,
      platform: proposalPlatform,
      agenda: proposalAgenda.trim() || `${skillName} bo‘yicha amaliy mashg‘ulot`,
      status: "pending",
    };

    setSending(true);
    try {
      await sendSessionChatMessage(sessionId, {
        sessionId,
        senderId: userId,
        senderName: userName,
        text: `📅 Dars vaqti va joyi taklifi:\n• Sana: ${dateStr}\n• Soat: ${timeStr}\n• Platforma: ${platformLabel}${
          proposalAgenda ? `\n• Reja: ${proposalAgenda}` : ""
        }`,
        type: "logistics_proposal",
        logistics: proposal,
      });

      closeLogistics();
      setProposalAgenda("");
      toast.success("Dars vaqti taklifi yuborildi!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Taklifni yuborib bo‘lmadi: ${msg}`);
    } finally {
      setSending(false);
    }
  };

  // Respond to a proposal in Firestore (Accept / Decline)
  const handleRespondToProposal = async (msg: ChatMessage, accept: boolean) => {
    if (!msg.logistics || sending) return;

    const newStatus: "accepted" | "declined" = accept ? "accepted" : "declined";
    setSending(true);

    try {
      // 1. Update proposal status in Firestore document
      await updateSessionChatMessage(sessionId, msg.id, {
        logistics: {
          ...msg.logistics,
          status: newStatus,
        },
      });

      // 2. Add confirmation notice message in Firestore
      const confirmationText = accept
        ? `✅ ${userName} dars vaqtini tasdiqladi: ${msg.logistics.proposedDate} soat ${msg.logistics.proposedTime} (${PLATFORM_LABELS[msg.logistics.platform || "peerswap"]})`
        : `❌ ${userName} bu vaqtni qulay emas deb topdi. Iltimos, boshqa vaqtni taklif qiling.`;

      await sendSessionChatMessage(sessionId, {
        sessionId,
        senderId: userId,
        senderName: "PeerSwap",
        text: confirmationText,
        type: accept ? "logistics_accepted" : "system",
      });

      if (accept) {
        toast.success("Dars vaqti muvaffaqiyatli kelishildi!");
        onLogisticsConfirmed?.({
          date: msg.logistics.proposedDate || "",
          time: msg.logistics.proposedTime || "",
          platform: msg.logistics.platform || "peerswap",
        });
      } else {
        toast.info("Taklif rad etildi, yangi vaqt taklif qilishingiz mumkin.");
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      toast.error(`Javobni saqlab bo‘lmadi: ${errMsg}`);
    } finally {
      setSending(false);
    }
  };

  const formatMsgTime = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  // Preset date helpers for proposal form
  const setQuickDate = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    setProposalDate(localDate(d));
  };

  return (
    <Collapsible open={showLogisticsDrawer} onOpenChange={setShowLogisticsDrawer} asChild>
      <div
        className={`flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm ${className}`}
      >
        {/* Header */}
        {showHeader && (
          <div
            data-chat-header
            className="flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3 shrink-0"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="relative shrink-0">
                <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary-ink font-semibold text-sm">
                  {partnerName.slice(0, 2).toUpperCase()}
                </div>
                <span
                  className="absolute bottom-0 right-0 size-2.5 rounded-full bg-success border-2 border-card"
                  title="Onlayn aloqa"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h3 className="truncate text-sm font-semibold text-foreground leading-tight">
                    {partnerName}
                  </h3>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-success/10 text-success">
                    Jonli suhbat
                  </span>
                </div>
                <p className="min-w-0 text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <Sparkles className="size-3 text-foreground shrink-0" />
                  <span className="truncate max-w-[200px] sm:max-w-[320px]">
                    Mavzu: <span className="font-medium text-foreground">{skillName}</span>
                  </span>
                  {scheduledTime && <span>· {scheduledTime}</span>}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                aria-expanded={showLogisticsDrawer}
                aria-controls={logisticsId}
                onClick={(event) => {
                  logisticsTrigger.current = event.currentTarget;
                  setShowLogisticsDrawer((open) => !open);
                }}
                className="gap-1.5 text-xs h-8"
                title="Dars vaqti va joyini kelishish"
              >
                <Calendar className="size-3.5 text-primary-ink" />
                <span className="hidden sm:inline">Vaqt taklif qilish</span>
                {showLogisticsDrawer ? (
                  <ChevronUp className="size-3" />
                ) : (
                  <ChevronDown className="size-3" />
                )}
              </Button>
              {onOpenVideoCall && (
                <Button
                  size="sm"
                  onClick={onOpenVideoCall}
                  aria-label="Video darsni ochish"
                  className="gap-1.5 text-xs h-8 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
                >
                  <Video className="size-3.5" />
                  <span className="hidden sm:inline">Video dars</span>
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Logistics Proposal Drawer / Panel */}
        <CollapsibleContent
          data-chat-logistics
          id={logisticsId}
          className="motion-disclosure bg-secondary/40 border-b border-border shrink-0"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              closeLogistics();
            }
          }}
        >
          <div className="p-3.5">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Calendar className="size-3.5 text-primary-ink" />
                Dars logistikasini kelishish (Vaqt va Platforma)
              </div>
              <button
                type="button"
                onClick={closeLogistics}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Yopish ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-2.5">
              {/* Date */}
              <div>
                <label className="text-[11px] font-medium text-muted-foreground block mb-1">
                  Kuni
                </label>
                <div className="flex gap-1 mb-1">
                  <button
                    type="button"
                    onClick={() => setQuickDate(0)}
                    className="px-2 py-0.5 rounded text-[10px] bg-secondary hover:bg-secondary/80 border border-border"
                  >
                    Bugun
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDate(1)}
                    className="px-2 py-0.5 rounded text-[10px] bg-secondary hover:bg-secondary/80 border border-border"
                  >
                    Ertaga
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDate(2)}
                    className="px-2 py-0.5 rounded text-[10px] bg-secondary hover:bg-secondary/80 border border-border"
                  >
                    Indinga
                  </button>
                </div>
                <Input
                  aria-label="Dars kuni"
                  type="date"
                  value={proposalDate}
                  onChange={(e) => setProposalDate(e.target.value)}
                  className="h-8 text-xs bg-card"
                />
              </div>

              {/* Time */}
              <div>
                <label className="text-[11px] font-medium text-muted-foreground block mb-1">
                  Boshlanish vaqti
                </label>
                <div className="flex gap-1 mb-1">
                  {["10:00", "15:00", "19:00", "20:30"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setProposalTime(t)}
                      className="px-1.5 py-0.5 rounded text-[10px] bg-secondary hover:bg-secondary/80 border border-border"
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <Input
                  aria-label="Dars boshlanish vaqti"
                  type="time"
                  value={proposalTime}
                  onChange={(e) => setProposalTime(e.target.value)}
                  className="h-8 text-xs bg-card"
                />
              </div>

              {/* Platform */}
              <div>
                <label className="text-[11px] font-medium text-muted-foreground block mb-1">
                  O‘tkazish joyi
                </label>
                <select
                  aria-label="Dars o‘tkazish joyi"
                  value={proposalPlatform}
                  onChange={(e) =>
                    setProposalPlatform(
                      e.target.value as
                        "peerswap" | "google_meet" | "zoom" | "telegram" | "offline",
                    )
                  }
                  className="h-8 w-full rounded-md border border-border bg-card px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="peerswap">PeerSwap Video (tavsiya etiladi)</option>
                  <option value="google_meet">Google Meet</option>
                  <option value="telegram">Telegram qo‘ng‘iroq</option>
                  <option value="zoom">Zoom</option>
                  <option value="offline">Yuzma-yuz uchrashuv</option>
                </select>
              </div>
            </div>

            {/* Agenda */}
            <div className="flex items-center gap-2">
              <Input
                placeholder="Dars mavzusi yoki qisqa reja (ixtiyoriy, masalan: 1-amaliyot)"
                value={proposalAgenda}
                onChange={(e) => setProposalAgenda(e.target.value)}
                className="h-8 text-xs flex-1 bg-card"
              />
              <Button
                size="sm"
                loading={sending}
                onClick={handleSendLogisticsProposal}
                className="h-8 text-xs gap-1.5 shrink-0"
              >
                <Calendar className="size-3.5" />
                Taklifni yuborish
              </Button>
            </div>
          </div>
        </CollapsibleContent>

        {/* Messages Feed */}
        <div ref={messageList} className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/20">
          {/* Loading State */}
          {loading && (
            <div className="motion-status flex h-full min-h-[220px] flex-col items-center justify-center gap-2 text-muted-foreground">
              <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="text-xs">Xabarlar yuklanmoqda…</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="motion-status flex h-full min-h-[220px] flex-col items-center justify-center gap-2.5 p-4 text-center">
              <div className="rounded-full bg-destructive/10 p-2.5 text-destructive">
                <AlertCircle className="size-5" />
              </div>
              <p className="text-xs text-destructive max-w-sm font-medium">{error}</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && messages.length === 0 && (
            <div className="motion-status flex h-full min-h-[220px] flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
              <div className="rounded-full bg-secondary p-3 text-muted-foreground">
                <MessageSquare className="size-6" />
              </div>
              <p className="text-sm font-medium text-foreground">Hozircha xabarlar yo‘q</p>
              <p className="text-xs max-w-xs leading-relaxed">
                {partnerName} bilan dars vaqti, joyi va rejalarini kelishish uchun birinchi xabarni
                yuboring.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            messages.map((m) => {
              const isMe = m.senderId === userId;
              const isSys = m.senderId === "system" || m.type === "system";
              const isProposal = m.type === "logistics_proposal" && m.logistics;
              const isAcceptedNotice = m.type === "logistics_accepted";

              if (isSys || isAcceptedNotice) {
                return (
                  <div
                    key={m.id}
                    data-motion-key={m.id}
                    className="mx-auto max-w-lg text-center py-1"
                  >
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs border ${
                        isAcceptedNotice
                          ? "bg-success/10 border-success/30 text-success font-medium"
                          : "bg-secondary border-border text-muted-foreground"
                      }`}
                    >
                      {isAcceptedNotice ? (
                        <CheckCircle2 className="size-3.5 text-success shrink-0" />
                      ) : (
                        <HelpCircle className="size-3.5 shrink-0" />
                      )}
                      <span>{m.text}</span>
                    </div>
                  </div>
                );
              }

              // Structured Logistics Proposal Card
              if (isProposal && m.logistics) {
                const prop = m.logistics;
                const isPending = prop.status === "pending";
                const isAccepted = prop.status === "accepted";
                const isDeclined = prop.status === "declined";

                return (
                  <div
                    key={m.id}
                    data-motion-key={m.id}
                    className={`flex flex-col ${isMe ? "items-end" : "items-start"} my-1`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1 px-1">
                      <span>{isMe ? "Siz taklif qildingiz" : `${m.senderName} taklif qildi`}</span>
                      <span>·</span>
                      <span>{formatMsgTime(m.createdAt)}</span>
                    </div>

                    <div
                      className={`w-full max-w-md rounded-xl p-3.5 border transition-colors ${
                        isAccepted
                          ? "bg-success/10 border-success/40"
                          : isDeclined
                            ? "bg-destructive/10 border-destructive/30 opacity-80"
                            : "bg-card border-border shadow-sm"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                          <Calendar className="size-3.5 text-primary-ink" />
                          Dars vaqti taklifi
                        </span>
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                            isAccepted
                              ? "bg-success/20 text-success"
                              : isDeclined
                                ? "bg-destructive/20 text-destructive"
                                : "bg-warning/20 text-warning"
                          }`}
                        >
                          {isAccepted
                            ? "✅ Tasdiqlangan"
                            : isDeclined
                              ? "❌ Rad etilgan"
                              : "⏳ Javob kutilmoqda"}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center gap-2 text-foreground font-medium">
                          <Clock className="size-3.5 text-muted-foreground shrink-0" />
                          <span>
                            {prop.proposedDate} soat {prop.proposedTime}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="size-3.5 shrink-0" />
                          <span>{PLATFORM_LABELS[prop.platform || "peerswap"]}</span>
                        </div>

                        {prop.agenda && (
                          <div className="flex items-start gap-2 text-muted-foreground pt-1 border-t border-border/50 text-[11px]">
                            <FileText className="size-3.5 shrink-0 mt-0.5" />
                            <span>Reja: {prop.agenda}</span>
                          </div>
                        )}
                      </div>

                      {/* Actions for recipient if pending */}
                      {!isMe && isPending && (
                        <div className="mt-3 pt-2.5 border-t border-border flex items-center gap-2 justify-end">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRespondToProposal(m, false)}
                            className="text-xs h-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <XCircle className="size-3.5 mr-1" />
                            Rad etish
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleRespondToProposal(m, true)}
                            className="text-xs h-7 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
                          >
                            <CheckCircle2 className="size-3.5 mr-1" />
                            Qabul qilish
                          </Button>
                        </div>
                      )}

                      {/* Direct button to launch video call if accepted */}
                      {isAccepted && onOpenVideoCall && (
                        <div className="mt-2.5 pt-2 border-t border-success/20 flex items-center justify-between">
                          <span className="text-[11px] text-success">Vaqt belgilandi!</span>
                          <Button
                            size="sm"
                            onClick={onOpenVideoCall}
                            className="text-xs h-7 gap-1 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
                          >
                            <Video className="size-3" />
                            Xonaga kirish
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              // Regular message bubble
              return (
                <div
                  key={m.id}
                  data-motion-key={m.id}
                  className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1 px-1">
                    <span>{isMe ? "Siz" : m.senderName}</span>
                    <span>·</span>
                    <span>{formatMsgTime(m.createdAt)}</span>
                  </div>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                      isMe
                        ? "bg-secondary text-secondary-foreground border border-primary/30 rounded-tr-none"
                        : "bg-card text-foreground rounded-tl-none border border-border shadow-xs"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                  </div>
                </div>
              );
            })}

          {/* Real-time typing indicator */}
          {partnerTyping && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground px-2 py-1">
              <div className="flex gap-1">
                <span className="size-1.5 rounded-full bg-primary" />
                <span className="size-1.5 rounded-full bg-primary" />
                <span className="size-1.5 rounded-full bg-primary" />
              </div>
              <span>{partnerName} yozmoqda…</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Logistics Chips */}
        <div className="border-t border-border/70 bg-card px-3 py-2 overflow-x-auto flex gap-1.5 shrink-0 scrollbar-none">
          {LOGISTICS_QUICK_CHIPS.map((chip, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSendMessage(chip)}
              className="whitespace-nowrap rounded-full border border-border bg-secondary/60 hover:bg-secondary px-3 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input bar */}
        <div className="border-t border-border bg-card p-3 flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-expanded={showLogisticsDrawer}
            aria-controls={logisticsId}
            onClick={(event) => {
              logisticsTrigger.current = event.currentTarget;
              setShowLogisticsDrawer((open) => !open);
            }}
            title="Dars vaqtini taklif qilish"
            disabled={loading || !!error || sending}
            className="shrink-0 h-9 w-9 text-muted-foreground hover:text-primary-ink"
          >
            <Calendar className="size-4" />
          </Button>

          <Input
            value={inputText}
            onChange={(e) => handleInputChange(e.target.value)}
            disabled={loading || !!error || sending}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder={
              error
                ? "Xatolik tufayli xabar yuborib bo‘lmaydi"
                : "Xabar yozing (masalan, qulay vaqtingizni ayting)…"
            }
            className="flex-1 h-9 text-sm"
          />

          <Button
            onClick={() => handleSendMessage()}
            size="icon"
            loading={sending}
            disabled={!inputText.trim() || sending || loading || !!error}
            className="shrink-0 h-9 w-9"
            title="Yuborish"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </Collapsible>
  );
}
