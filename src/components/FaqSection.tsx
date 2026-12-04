import {
  HelpCircle,
  Repeat2,
  Coins,
  ShieldCheck,
  Video,
  Sparkles,
  Calendar,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";

const FAQ_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "item-1": Repeat2,
  "item-2": Coins,
  "item-3": Sparkles,
  "item-4": Video,
  "item-5": ShieldCheck,
  "item-6": Calendar,
  "item-7": MessageSquare,
};

interface FaqItemData {
  id: string;
  question: string;
  badge: string;
  answer: string;
}

export function FaqSection() {
  const { t, tRaw } = useTranslation();

  const faqItems = tRaw<FaqItemData[]>("faq.items", []);

  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-20">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-secondary/60 px-3.5 py-1 text-xs text-muted-foreground backdrop-blur">
          <HelpCircle className="size-3.5 text-foreground" />
          <span>{t("faq.badge", "Ko‘p beriladigan savollar")}</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
          {t("faq.title", "Ko‘nikma almashish qanday ishlaydi?")}
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {t(
            "faq.subtitle",
            "PeerSwap platformasining ishlash tartibi, PeerPoint tizimi, video darslar va xavfsizlik qoidalari haqidagi barcha muhim savollarga javoblar.",
          )}
        </p>
      </div>

      {/* Accordion List */}
      <div className="mt-12 surface-card p-4 sm:p-8 rounded-2xl border border-border/60 shadow-sm">
        <Accordion type="single" collapsible defaultValue="item-1" className="w-full space-y-2">
          {faqItems.map((item) => {
            const Icon = FAQ_ICONS[item.id] || HelpCircle;
            return (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="border border-border/50 rounded-xl px-4 py-1 data-[state=open]:bg-secondary/30 data-[state=open]:border-accent/30 transition-colors"
              >
                <AccordionTrigger className="hover:no-underline py-4 text-left gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground border border-border/60">
                      <Icon className="size-4" />
                    </span>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5">
                      <span className="text-sm sm:text-base font-semibold text-foreground">
                        {item.question}
                      </span>
                      <span className="inline-block w-fit text-[11px] font-medium px-2 py-0.5 rounded-full bg-accent/15 text-foreground border border-accent/20">
                        {item.badge}
                      </span>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-1 pb-4 text-sm text-muted-foreground leading-relaxed pl-11 pr-2">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>

      {/* Bottom Help CTA */}
      <div className="mt-8 rounded-xl border border-border/60 bg-secondary/40 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {t("faq.unansweredTitle", "Savolingizga javob topmadingizmi?")}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t(
              "faq.unansweredDesc",
              "Ro‘yxatdan o‘tib, hamjamiyatdagi boshqa a’zolar bilan bevosita suhbatlashishingiz mumkin.",
            )}
          </p>
        </div>
        <Button asChild size="sm" className="bg-primary hover:bg-primary/90 shrink-0 gap-1.5">
          <Link to="/signup">
            {t("faq.signupButton", "Ro‘yxatdan o‘tish")}
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
