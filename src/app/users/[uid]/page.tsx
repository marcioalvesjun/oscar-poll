"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { Category, Nominee, User as AppUser, Vote } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Award, Heart } from "lucide-react";

export default function UserVotesPage({ params }: { params: Promise<{ uid: string }> }) {
  const { uid } = use(params);
  const { user, loading } = useAuth();
  const router = useRouter();

  const [targetUser, setTargetUser] = useState<AppUser | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [nominees, setNominees] = useState<Nominee[]>([]);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        // Fetch target user profile
        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setTargetUser(userSnap.data() as AppUser);
        } else {
          router.push("/users");
          return;
        }

        // Fetch categories
        const catSnap = await getDocs(collection(db, "categories"));
        setCategories(catSnap.docs.map(d => d.data() as Category).sort((a, b) => a.order - b.order));

        // Fetch all nominees
        const nomSnap = await getDocs(collection(db, "nominees"));
        setNominees(nomSnap.docs.map(d => ({ id: d.id, ...d.data() } as Nominee)));

        // Fetch target user's votes
        const q = query(collection(db, "votes"), where("userId", "==", uid));
        const voteSnap = await getDocs(q);
        setVotes(voteSnap.docs.map(d => d.data() as Vote));
      } catch (error) {
        console.error("Error fetching user data", error);
      } finally {
        setFetching(false);
      }
    };

    loadData();
  }, [uid, user, router]);

  if (loading || fetching) {
    return (
      <div className="max-w-3xl mx-auto p-4 space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!targetUser || !user) return null;

  return (
    <div className="max-w-3xl mx-auto p-4 py-8 space-y-6">
      <Link href="/users" className="inline-flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Voltar para Usuários
      </Link>
      
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Votos de @{targetUser.username}</h1>
        <p className="text-zinc-500">Confira as previsões deste usuário.</p>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => {
          const vote = votes.find(v => v.categoryId === cat.id);
          const willWin = nominees.find(n => n.id === vote?.willWinNomineeId);
          const wantToWin = nominees.find(n => n.id === vote?.wantToWinNomineeId);

          return (
            <Card key={cat.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-amber-500">{cat.namePtBr}</CardTitle>
                <p className="text-sm text-zinc-500">{cat.nameEn}</p>
              </CardHeader>
              <CardContent>
                {!vote ? (
                  <p className="text-sm text-zinc-400 italic">Não votou nesta categoria.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                    <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border">
                      <div className="flex items-center text-xs font-bold text-amber-600 mb-1 uppercase tracking-wider">
                        <Award className="w-3 h-3 mr-1" /> Vai Ganhar
                      </div>
                      <p className="font-semibold">{willWin?.movieNamePtBr || "Não selecionado"}</p>
                      {willWin && <p className="text-sm text-zinc-500">{willWin.nomineeName}</p>}
                    </div>
                    
                    <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg border">
                      <div className="flex items-center text-xs font-bold text-red-500 mb-1 uppercase tracking-wider">
                        <Heart className="w-3 h-3 mr-1" /> Quero que Ganhe
                      </div>
                      <p className="font-semibold">{wantToWin?.movieNamePtBr || "Não selecionado"}</p>
                      {wantToWin && <p className="text-sm text-zinc-500">{wantToWin.nomineeName}</p>}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
