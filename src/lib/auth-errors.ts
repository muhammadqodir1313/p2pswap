type Language = "uz";

export function authErrorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error && typeof error.code === "string") {
    return /^auth\/[a-z-]+$/.test(error.code) ? error.code : "auth/unknown";
  }
  return "auth/unknown";
}

/** Never expose a raw backend payload, credential, or token in user-facing errors. */
export function authErrorMessage(
  error: unknown,
  fallback: string,
  language: Language,
  hostname: string,
): string {
  const code = authErrorCode(error);
  const messages = {
    "auth/unauthorized-domain": {
      uz: `Google orqali kirish uchun ${hostname} manzili Firebase Authentication → Settings → Authorized domains ro‘yxatiga qo‘shilishi kerak.`,
    },
    "auth/operation-not-allowed": {
      uz: "Bu kirish usuli Firebase Authentication sozlamalarida yoqilmagan. Administrator bilan bog‘laning.",
    },
    "auth/network-request-failed": {
      uz: "Autentifikatsiya xizmatiga ulanib bo‘lmadi. Internet aloqasini tekshirib, qayta urinib ko‘ring.",
    },
    "auth/too-many-requests": {
      uz: "Juda ko‘p urinish bo‘ldi. Biroz kutib, qayta urinib ko‘ring.",
    },
  };
  return messages[code as keyof typeof messages]?.[language] ?? fallback;
}
