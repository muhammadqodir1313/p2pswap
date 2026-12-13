import { withDeadline } from "./async-deadline";
import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from "react";
import {
  type User,
  type UserCredential,
  getAdditionalUserInfo,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "@tanstack/react-router";

import { auth, googleProvider, db, testFirestoreConnection } from "@/lib/firebase";
import { learningWorkspaceEnabled } from "@/features/learning/preview";
import { clearWorkspaceDrafts } from "@/features/learning/workspace/drafts";
import { clearWorkspaceReview } from "@/features/learning/workspace/mistake-review";
import {
  provisionProfile,
  rememberSignup,
  beginRegistration,
  interruptedRegistration,
  type OnboardingStatus,
} from "./profile-provisioning";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  onboardingStatus: OnboardingStatus | undefined;
  profileIssue: boolean;
  retryProfile: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (
    email: string,
    pass: string,
    firstName: string,
    lastName: string,
  ) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  isAdmin: false,
  onboardingStatus: undefined,
  profileIssue: false,
  retryProfile: async () => {},
  signInWithGoogle: async () => {},
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  signOut: async () => {},
});

async function checkIsAdmin(u: User): Promise<boolean> {
  try {
    const tokenResult = await u.getIdTokenResult();
    if (tokenResult.claims["admin"] === true) {
      return true;
    }
    const adminRef = doc(db, "admins", u.uid);
    const snap = await getDoc(adminRef);
    return snap.exists();
  } catch (err) {
    console.warn("Could not check admin status:", err);
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus>();
  const [profileIssue, setProfileIssue] = useState(false);
  const authAction = useRef(false);
  async function prepareUser(
    nextUser: User,
    isNew = false,
    name?: { first: string; last: string },
  ) {
    setProfileIssue(false);
    try {
      const [data, admin] = await withDeadline(
        Promise.all([
          provisionProfile(nextUser, isNew || interruptedRegistration(nextUser), name),
          checkIsAdmin(nextUser),
        ]),
      );
      if (auth.currentUser?.uid !== nextUser.uid) return;
      setIsAdmin(admin);
      setOnboardingStatus(data["onboarding_status"] as OnboardingStatus | undefined);
    } catch {
      if (auth.currentUser?.uid === nextUser.uid) setProfileIssue(true);
    }
  }
  const retryProfile = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await prepareUser(auth.currentUser);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void testFirestoreConnection();
    let previousUid = auth.currentUser?.uid;
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      if (learningWorkspaceEnabled && previousUid && previousUid !== nextUser?.uid) {
        clearWorkspaceDrafts(previousUid);
        clearWorkspaceReview(previousUid);
      }
      previousUid = nextUser?.uid;
      setUser(nextUser);
      if (authAction.current) return;
      setLoading(true);
      if (nextUser) await prepareUser(nextUser);
      else {
        setIsAdmin(false);
        setOnboardingStatus(undefined);
        setProfileIssue(false);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);
  const authenticate = async (
    operation: () => Promise<UserCredential>,
    name?: { first: string; last: string },
  ) => {
    authAction.current = true;
    setLoading(true);
    try {
      const result = await operation();
      const isNew = getAdditionalUserInfo(result)?.isNewUser === true;
      if (isNew) rememberSignup(result.user.uid);
      setUser(result.user);
      if (name) {
        try {
          await updateProfile(result.user, { displayName: (name.first + " " + name.last).trim() });
        } catch {
          /* Profile names are persisted below, with a retry on failure. */
        }
      }
      await prepareUser(result.user, isNew, name);
    } catch (error) {
      try {
        localStorage.removeItem("peerswap:registration-started");
      } catch {
        /* Optional recovery marker. */
      }
      throw error;
    } finally {
      authAction.current = false;
      setLoading(false);
    }
  };
  const signInWithGoogle = () => {
    beginRegistration();
    return authenticate(() => signInWithPopup(auth, googleProvider));
  };
  const signInWithEmail = (email: string, pass: string) =>
    authenticate(() => signInWithEmailAndPassword(auth, email.trim(), pass));
  const signUpWithEmail = (email: string, pass: string, firstName: string, lastName: string) => {
    beginRegistration();
    return authenticate(() => createUserWithEmailAndPassword(auth, email.trim(), pass), {
      first: firstName,
      last: lastName,
    });
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        onboardingStatus,
        profileIssue,
        retryProfile,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

/** Redirects to /login once we know there is no session. */
export function useRequireAuth() {
  const { user, loading, onboardingStatus, profileIssue } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/login" });
    } else if (
      !loading &&
      user &&
      (onboardingStatus === "pending" || profileIssue) &&
      window.location.pathname !== "/onboarding"
    ) {
      navigate({ to: "/onboarding" });
    }
  }, [loading, user, navigate, onboardingStatus, profileIssue]);

  return { user, loading };
}

/** Redirects to /login if no session, or to /dashboard if user is not an admin. */
export function useRequireAdmin() {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate({ to: "/login" });
      } else if (!isAdmin) {
        navigate({ to: "/dashboard" });
      }
    }
  }, [loading, user, isAdmin, navigate]);

  return { user, loading, isAdmin };
}
