"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User as FirebaseUser, onAuthStateChanged, signOut, updatePassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { User as AppUser } from "@/types";
import { toast } from "sonner";

interface AuthContextType {
  user: AppUser | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  updateUserPassword: (newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// We append this domain to make username login work with Firebase Email/Pass
export const DOMAIN = "@oscarpoll.app";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currUser) => {
      setFirebaseUser(currUser);
      if (currUser) {
        // Fetch custom user profile from Firestore
        try {
          const docRef = doc(db, "users", currUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUser(docSnap.data() as AppUser);
          } else {
            console.error("User document not found");
            setUser(null);
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      toast.success("Saiu com sucesso!");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Desconhecido";
      toast.error("Erro ao sair: " + msg);
    }
  };

  const updateUserPassword = async (newPassword: string) => {
    if (!firebaseUser) throw new Error("Não autenticado");
    await updatePassword(firebaseUser, newPassword);
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, loading, logout, updateUserPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
