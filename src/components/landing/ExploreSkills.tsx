import { useState } from "react";
import { ArrowUpRight, Check, X } from "lucide-react";
import { skillCategories } from "./skill-exploration";
import { SkillEmblem } from "./SkillEmblem";
import "./skill-interactions.css";

export function ExploreSkills({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (skill: string | null) => void;
}) {
  const [categoryIndex, setCategoryIndex] = useState(0);
  const category = skillCategories[categoryIndex]!;
  const selectedCategory = skillCategories.find(
    (group) => selected && group.skills.includes(selected),
  );
  return (
    <section
      className="peer-explore peer-wrap"
      id="explore-skills"
      aria-labelledby="peer-explore-heading"
    >
      <div className="peer-explore-heading">
        <div>
          <p className="peer-explore-eyebrow">01 / KO‘NIKMALAR</p>
          <h2 id="peer-explore-heading">
            Qaysi ko‘nikmani
            <br />
            <em>o‘rganmoqchisiz?</em>
          </h2>
        </div>
        <p>
          Yo‘nalishni tanlab, ko‘nikmalarni ko‘ring. Bular ko‘nikma misollari — hamkorlar ro‘yxati
          emas.
        </p>
      </div>
      <div className="peer-skill-categories" role="group" aria-label="Ko‘nikma yo‘nalishlari">
        {skillCategories.map((group, index) => (
          <button
            type="button"
            key={group.id}
            aria-pressed={index === categoryIndex}
            aria-controls="peer-skill-cards"
            onClick={() => setCategoryIndex(index)}
          >
            {group.label}
          </button>
        ))}
      </div>
      <div className="peer-explore-selection">
        <p role="status">
          {selected ? (
            <>
              Tanlangan ko‘nikma: <strong>{selected}</strong>
              {selectedCategory?.id !== category.id && <span> · {selectedCategory?.label}</span>}
            </>
          ) : (
            "Hali ko‘nikma tanlamadingiz."
          )}
        </p>
        <button type="button" disabled={!selected} onClick={() => onSelect(null)}>
          <X size={15} aria-hidden="true" /> Tanlovni tozalash
        </button>
      </div>
      <div
        className="peer-skill-cards"
        id="peer-skill-cards"
        aria-label={`${category.label} ko‘nikmalari`}
      >
        {category.skills.map((skill) => (
          <button
            type="button"
            className="peer-skill-card"
            key={skill}
            aria-pressed={selected === skill}
            onClick={() => onSelect(selected === skill ? null : skill)}
          >
            <span className="peer-skill-card-top">
              <SkillEmblem kind={category.id} />
              <span>{category.label}</span>
            </span>
            <strong>{skill}</strong>
            <span className="peer-skill-card-action">
              {selected === skill ? "Tanlangan" : "Tanlash"}
              {selected === skill ? (
                <Check size={18} aria-hidden="true" />
              ) : (
                <ArrowUpRight size={18} aria-hidden="true" />
              )}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
