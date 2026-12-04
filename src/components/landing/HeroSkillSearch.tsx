import { useId, useRef, useState } from "react";
import { Search, ArrowUpRight, Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { selectExistingSkill, skillSuggestions } from "./skill-exploration";

type Props = { selected: string | null; onSelect: (skill: string | null) => void };

export function HeroSkillSearch({ selected, onSelect }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(selected ?? "");
  const [previous, setPrevious] = useState(selected);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Prop-driven selection from Explore updates the input without moving focus.
  if (previous !== selected) {
    setPrevious(selected);
    setQuery(selected ?? "");
    setActive(-1);
    setOpen(false);
  }
  const suggestions = skillSuggestions(query);
  const choose = (value: string) => {
    const skill = selectExistingSkill(value);
    if (!skill) return;
    setQuery(skill);
    onSelect(skill);
    setOpen(false);
    setActive(-1);
  };
  return (
    <div
      className="peer-skill-search"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <label htmlFor={id}>Nimani o‘rganmoqchisiz?</label>
      <div className="peer-skill-input-wrap">
        <Search size={19} aria-hidden="true" />
        <Input
          ref={input}
          id={id}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${id}-options`}
          aria-activedescendant={
            open && active >= 0 && suggestions[active] ? `${id}-option-${active}` : undefined
          }
          aria-describedby={`${id}-help`}
          autoComplete="off"
          spellCheck={false}
          maxLength={80}
          placeholder="Masalan, Python yoki ingliz tili"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
              setActive((index) =>
                suggestions.length
                  ? event.key === "ArrowDown"
                    ? (index + 1) % suggestions.length
                    : index <= 0
                      ? suggestions.length - 1
                      : index - 1
                  : -1,
              );
            } else if (event.key === "Enter" && open) {
              event.preventDefault();
              const value = suggestions[active] ?? selectExistingSkill(query);
              if (value) choose(value);
            } else if (event.key === "Escape") {
              event.preventDefault();
              setOpen(false);
              setActive(-1);
            } else if (event.key === "Tab") setOpen(false);
          }}
        />
        {(query || selected) && (
          <button
            type="button"
            className="peer-skill-clear"
            aria-label="Ko‘nikma tanlovini tozalash"
            onClick={() => {
              onSelect(null);
              setQuery("");
              setActive(-1);
              input.current?.focus();
              setOpen(true);
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="peer-skill-popup" hidden={!open}>
        <p className="peer-skill-popup-label">
          {query.trim() ? "Mos ko‘nikmalar" : "Ko‘nikma tanlang"}
        </p>
        <ul id={`${id}-options`} role="listbox" aria-label="Ko‘nikma takliflari">
          {suggestions.map((skill, index) => (
            <li
              key={skill}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={index === active}
              data-active={index === active}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(skill)}
            >
              <span>{skill}</span>
              {selected === skill ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <ArrowUpRight size={16} aria-hidden="true" />
              )}
            </li>
          ))}
        </ul>
        {!suggestions.length && (
          <p className="peer-skill-no-match" role="status">
            Bu nomga mos ko‘nikma topilmadi. Boshqa nom bilan qidiring.
          </p>
        )}
      </div>
      <p id={`${id}-help`} className="peer-skill-help">
        Tanlov faqat shu sahifada amal qiladi. Hamkor qidirish sahifasiga o‘tmaydi.
      </p>
      <p className="peer-skill-status" role="status">
        {selected ? `Tanlangan ko‘nikma: ${selected}` : "Hali ko‘nikma tanlamadingiz."}
      </p>
    </div>
  );
}
