import type { FormEvent } from "react";

/** Native validation stays accessible even when the browser UI is not Uzbek. */
export function localizeAuthValidation(event: FormEvent<HTMLFormElement>) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  const validity = input.validity;
  input.setCustomValidity(
    validity.valueMissing
      ? "Bu maydonni to‘ldiring."
      : validity.typeMismatch && input.type === "email"
        ? "Elektron pochta manzilini to‘g‘ri kiriting."
        : validity.tooShort
          ? `Kamida ${input.minLength} ta belgi kiriting.`
          : "Kiritilgan ma’lumotni tekshiring.",
  );
  input.setAttribute("aria-invalid", "true");
}
export function clearAuthValidation(event: FormEvent<HTMLFormElement>) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  input.setCustomValidity("");
  input.removeAttribute("aria-invalid");
}
