"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { User as AppUser } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, UserIcon } from "lucide-react";

export default function UsersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    const loadUsers = async () => {
      try {
        const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        const data = snap.docs
          .map((d) => d.data() as AppUser)
          .filter(u => u.username !== "admin");
        setUsers(data);
      } catch (error) {
        console.error("Error fetching users", error);
      } finally {
        setFetching(false);
      }
    };

    loadUsers();
  }, [user]);

  if (loading || fetching) {
    return (
      <div className="max-w-3xl mx-auto p-4 space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto p-4 py-8 space-y-6">
      <Link href="/" className="inline-flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Voltar ao Dashboard
      </Link>
      
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Outros Usuários</h1>
        <p className="text-zinc-500">Veja os votos de outras pessoas.</p>
      </div>

      <div className="flex flex-col gap-3">
        {users.filter(u => u.uid !== user?.uid).length === 0 ? (
           <p className="text-zinc-500 py-10 text-center">Nenhum outro usuário encontrado.</p>
        ) : (
          users.filter(u => u.uid !== user?.uid).map((targetUser) => (
            <Link href={`/users/${targetUser.uid}`} key={targetUser.uid}>
              <Card className="hover:border-amber-400 hover:shadow-sm transition-all cursor-pointer">
                <CardHeader className="p-4 flex flex-row items-center gap-4">
                  <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center">
                    <UserIcon className="w-5 h-5 text-zinc-500" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">@{targetUser.username}</CardTitle>
                    <p className="text-xs text-zinc-500">Membro desde {new Date(targetUser.createdAt).toLocaleDateString("pt-BR")}</p>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
