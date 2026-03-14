"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { Category, Vote, Nominee } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BadgeCheck, Clock } from "lucide-react";

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [nominees, setNominees] = useState<Nominee[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        const [catSnap, voteSnap, nomSnap] = await Promise.all([
          getDocs(collection(db, "categories")),
          getDocs(query(collection(db, "votes"), where("userId", "==", user.uid))),
          getDocs(collection(db, "nominees"))
        ]);

        const catData = catSnap.docs.map(d => d.data() as Category).sort((a, b) => a.order - b.order);
        setCategories(catData);

        const voteData = voteSnap.docs.map(d => d.data() as Vote);
        setVotes(voteData);

        const nomData = nomSnap.docs.map(d => d.data() as Nominee);
        setNominees(nomData);
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setFetching(false);
      }
    };

    loadData();
  }, [user]);

  if (loading || fetching) {
    return (
      <div className="max-w-5xl mx-auto p-4 space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto p-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight">Categorias (Categories)</h1>
          <p className="text-zinc-500">Selecione uma categoria para votar nos indicados (Select a category to vote).</p>
        </div>
        <Link href="/leaderboard">
          <Button variant="outline" className="w-full sm:w-auto">
            Ver Outros Votos
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 relative z-10">
        {categories.length === 0 ? (
          <div className="col-span-fulltext-center py-10 text-zinc-500">Nenhuma categoria encontrada.</div>
        ) : (
          categories.map((cat) => {
            const voteEntry = votes.find(v => v.categoryId === cat.id);
            const isVoted = voteEntry && voteEntry.willWinNomineeId && voteEntry.wantToWinNomineeId;

            let willWinNominee: Nominee | undefined;
            let wantToWinNominee: Nominee | undefined;

            if (isVoted) {
              willWinNominee = nominees.find(n => n.id === voteEntry.willWinNomineeId);
              wantToWinNominee = nominees.find(n => n.id === voteEntry.wantToWinNomineeId);
            }

            return (
              <Link href={`/category/${cat.id}`} key={cat.id}>
                <Card className="h-full flex flex-col hover:border-amber-400 hover:shadow-md transition-all cursor-pointer group">
                  <CardHeader className="p-4 flex flex-row items-start justify-between">
                    <div>
                      <CardTitle className="text-lg group-hover:text-amber-500 transition-colors">
                        {cat.namePtBr}
                      </CardTitle>
                      <CardDescription>{cat.nameEn}</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 mt-auto">
                    <div className="flex flex-col gap-2 text-sm font-medium">
                      {isVoted ? (
                        <>
                          <span className="text-green-600 flex items-center w-fit gap-1 bg-green-50 dark:bg-green-950/30 px-2 py-1 rounded-full mb-1">
                            <BadgeCheck className="w-4 h-4" /> Votado
                          </span>
                          {willWinNominee && (
                            <div className="text-zinc-600 dark:text-zinc-400 text-xs">
                              <span className="font-semibold text-amber-500 mr-1">VAI:</span> 
                              {willWinNominee.movieNamePtBr}
                              {willWinNominee.nomineeName && ` - ${willWinNominee.nomineeName}`}
                            </div>
                          )}
                          {wantToWinNominee && (
                            <div className="text-zinc-600 dark:text-zinc-400 text-xs">
                              <span className="font-semibold text-red-500 mr-1">QUERO:</span> 
                              {wantToWinNominee.movieNamePtBr}
                              {wantToWinNominee.nomineeName && ` - ${wantToWinNominee.nomineeName}`}
                            </div>
                          )}
                        </>
                      ) : (
                        <span className="text-amber-600 flex items-center w-fit gap-1 bg-amber-50 dark:bg-amber-950/30 px-2 py-1 rounded-full">
                          <Clock className="w-4 h-4" /> Pendente
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
