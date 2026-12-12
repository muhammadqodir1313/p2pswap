import { productMode } from "@/lib/product-mode";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BrandMark } from "../BrandMark";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Check,
  Plus,
  UserRound,
  MessagesSquare,
  GraduationCap,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { landingCopy, landingHeroCopy, workflowCopy } from "./copy";
import { useLandingMotion } from "./useLandingMotion";
import { PeerLightStream } from "./PeerLightStream";
import { ExchangeWorkflow } from "./ExchangeWorkflow";
import { ExchangeLines } from "./ExchangeLines";
import { HeroSkillSearch } from "./HeroSkillSearch";
import { saveLearnIntent } from "@/lib/learn-intent";
import { ExploreSkills } from "./ExploreSkills";
import "./landing.css";
import "./landing-foundation.css";
import "../ui-refinement.css";
import { EnvironmentNotice } from "../EnvironmentNotice";

type FaqItem = { id: string; question: string; answer: string };
const stepIcons = [UserRound, MessagesSquare, GraduationCap];

export function EditorialLanding() {
  const { language, i18n, t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [selectedSkill, setSelectedSkillState] = useState<string | null>(null);
  const setSelectedSkill = (skill: string | null) => {
    setSelectedSkillState(skill);
    saveLearnIntent(skill);
  };
  const root = useRef<HTMLDivElement>(null);
  const locale = mounted ? language : "uz";
  const originalCopy = landingCopy[locale];
  const copy = productMode.chatFirst
    ? {
        ...originalCopy,
        pointsBonus: t("mvp.landingBonus"),
        introBody: t("mvp.landingIntro"),
        steps: i18n.getResource(
          "uz",
          "translation",
          "mvp.landingSteps",
        ) as typeof originalCopy.steps,
      }
    : originalCopy;
  const hero = landingHeroCopy[locale];
  const resources = i18n.getResourceBundle(locale, "translation") as {
    faq?: { items?: FaqItem[] };
  };
  const questions: FaqItem[] = productMode.chatFirst
    ? i18n.getResource("uz", "translation", "mvp.landingFaq")
    : (resources.faq?.items ?? []);
  useEffect(() => {
    setMounted(true);
  }, []);
  useLandingMotion(root, mounted, locale);

  return (
    <div
      data-peer-theme="public-dark"
      className="peer-landing peer-atmosphere"
      data-language={locale}
      ref={root}
    >
      <PeerLightStream
        pauseLabel={workflowCopy[locale].pause}
        playLabel={workflowCopy[locale].play}
      />
      <a className="peer-skip" href="#peer-main">
        {hero.skip}
      </a>
      <header className="peer-header peer-wrap" id="landing-top">
        <Link to="/" className="peer-wordmark" aria-label="PeerSwap">
          <BrandMark className="peer-wordmark-mark" />
          peerswap<span>.</span>
        </Link>
        <nav className="peer-nav" aria-label="PeerSwap">
          <a href="#how-it-works">{copy.navHow}</a>
          {!productMode.chatFirst && <a href="#peerpoints">{hero.points}</a>}
          <a href="#faq">{copy.navFaq}</a>
        </nav>
        <div className="peer-header-actions">
          <Link className="peer-login" to="/login">
            {copy.login}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/signup" className="peer-button peer-button-primary peer-nav-signup">
            {copy.start}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="peer-main" tabIndex={-1}>
        <div className="peer-hero-shell">
          <section className="peer-hero peer-wrap" aria-labelledby="peer-heading">
            <div className="peer-hero-copy">
              <p className="peer-hero-eyebrow">{workflowCopy[locale].eyebrow}</p>
              <h1 className="peer-headline" id="peer-heading" key={locale}>
                {hero.lines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </h1>
              <p className="peer-hero-description">{hero.description}</p>
              <HeroSkillSearch selected={selectedSkill} onSelect={setSelectedSkill} />
              <div className="peer-hero-actions">
                <Link to="/signup" className="peer-button peer-button-primary">
                  {copy.free}
                  <ArrowUpRight size={19} aria-hidden="true" />
                </Link>
                <a href="#how-it-works" className="peer-button peer-button-secondary">
                  {hero.how}
                  <ArrowDown size={17} aria-hidden="true" />
                </a>
              </div>
              <p className="peer-hero-fact">
                <Check size={15} aria-hidden="true" />
                {copy.pointsBonus}
              </p>
              <p className="peer-skill-availability">
                Suhbatlar faqat mahalliy sinov muhitida mavjud. Ommaviy beta hali ochilmagan.
              </p>
            </div>

            <ExchangeWorkflow locale={locale} />
          </section>
        </div>
        <ExploreSkills selected={selectedSkill} onSelect={setSelectedSkill} />

        <section
          className="peer-section peer-how peer-wrap"
          id="how-it-works"
          aria-labelledby="peer-how-heading"
        >
          <div className="peer-section-heading">
            <ExchangeLines />
            <h2 id="peer-how-heading">{copy.introTitle}</h2>
            <p>{copy.introBody}</p>
          </div>
          <div className="peer-steps">
            {copy.steps.map((step, index) => {
              const Icon = stepIcons[index]!;
              return (
                <Link to="/signup" className="peer-step" key={step.title}>
                  <div className="peer-step-top">
                    <span>0{index + 1}</span>
                    <Icon size={23} strokeWidth={1.4} aria-hidden="true" />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                  <ArrowUpRight className="peer-step-arrow" size={21} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>

        {!productMode.chatFirst && (
          <section className="peer-points-shell" id="peerpoints">
            <div
              className="peer-section peer-points peer-wrap"
              aria-labelledby="peer-points-heading"
            >
              <div className="peer-points-copy">
                <h2 id="peer-points-heading">{copy.pointsTitle}</h2>
                <p>{copy.pointsBody}</p>
                <Link to="/signup" className="peer-text-link">
                  {copy.free}
                  <ArrowUpRight size={19} aria-hidden="true" />
                </Link>
              </div>
              <div className="peer-point-visual" aria-label={copy.pointsLesson}>
                <ExchangeLines orbit />
                <div className="peer-point-equation">
                  <div>
                    <strong>1</strong>
                    <span>{hero.lesson}</span>
                  </div>
                  <ArrowRight size={35} strokeWidth={1} aria-hidden="true" />
                  <div>
                    <strong>1</strong>
                    <span>{hero.point}</span>
                  </div>
                </div>
                <p>{hero.mechanism}</p>
                <div className="peer-point-note">
                  <Check size={17} aria-hidden="true" />
                  {hero.confirmed}
                </div>
              </div>
            </div>
          </section>
        )}

        <section
          className="peer-section peer-faq peer-wrap"
          id="faq"
          aria-labelledby="peer-faq-heading"
        >
          <div>
            <h2 id="peer-faq-heading">{copy.faqTitle}</h2>
            <span className="peer-question-mark" data-scroll-depth="20" aria-hidden="true">
              <MessagesSquare size={28} strokeWidth={1} />
            </span>
          </div>
          <div className="peer-faq-list">
            {questions.map((item) => (
              <details key={item.id}>
                <summary>
                  <span>{item.question}</span>
                  <Plus size={20} aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="peer-section peer-teaching peer-wrap">
          <h2>O‘rganganingizni boshqalarga tushuntiring — bilimingizni mustahkamlang.</h2>
          <p>
            PeerSwap’da yangi ko‘nikmalarni o‘rganing va bilganlaringizni boshqalar bilan
            bo‘lishing. Tushuntirish jarayoni mavzuni qayta ko‘rib chiqish va tushunishingizdagi
            bo‘shliqlarni aniqlashga yordam berishi mumkin.
          </p>
        </section>
        <section
          className="peer-section peer-closing peer-wrap"
          aria-labelledby="peer-close-heading"
        >
          <h2 id="peer-close-heading">{copy.closeTitle}</h2>
          <p>{copy.closeBody}</p>
          <Link to="/signup" className="peer-button peer-button-primary">
            {copy.free}
            <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
        </section>
      </main>

      <footer className="peer-footer peer-wrap">
        <EnvironmentNotice />
        <div className="peer-footer-main">
          <Link to="/" className="peer-wordmark" aria-label="PeerSwap">
            <BrandMark className="peer-wordmark-mark" />
            peerswap<span>.</span>
          </Link>
          <p>{copy.footer}</p>
          <a className="peer-text-link" href="#landing-top">
            {copy.top}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        <div className="peer-footer-bottom">
          <span>© {new Date().getFullYear()} PeerSwap</span>
          <span>{copy.rights}</span>
          <div>
            <Link to="/login">{copy.login}</Link>
            <Link to="/signup">{copy.start}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
