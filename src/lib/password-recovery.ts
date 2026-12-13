import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "./firebase";
import { withDeadline } from "./async-deadline";
import { authErrorCode } from "./auth-errors";

export const recoveryConfirmation =
  "Agar ushbu email bilan akkaunt mavjud bo‘lsa, parolni tiklash bo‘yicha ko‘rsatma yuboriladi.";

/** Preserve Firebase's configured email template/action handler. Never query account existence. */
export async function requestPasswordRecovery(email: string) {
  if (!navigator.onLine) throw { code: "auth/network-request-failed" };
  try {
    auth.languageCode = "uz";
    await withDeadline(sendPasswordResetEmail(auth, email.trim()));
  } catch (error) {
    // Older projects/emulators may return these even without enumeration protection.
    if (["auth/user-not-found", "auth/user-disabled"].includes(authErrorCode(error))) return;
    throw error;
  }
}
