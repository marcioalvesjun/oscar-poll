"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { User, Vote, Winner } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Trophy, ArrowLeft, Users } from "lucide-react";

type UserScore = {
  uid: string;
  username: string;
  willWinScore: number;
  wantToWinScore: number;
  totalScore: number;
};

export default function LeaderboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [scores, setScores] = useState<UserScore[]>([]);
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
        const [usersSnap, votesSnap, winnersSnap] = await Promise.all([
          getDocs(collection(db, "users")),
          getDocs(collection(db, "votes")),
          getDocs(collection(db, "winners")),
        ]);

        const usersList = usersSnap.docs
          .map(d => d.data() as User)
          .filter(u => u.username !== "admin");
        const votesList = votesSnap.docs.map(d => d.data() as Vote);
        const winnersList = winnersSnap.docs.map(d => d.data() as Winner);

        const calculatedScores = usersList.map((u): UserScore => {
          let willWinScore = 0;
          let wantToWinScore = 0;

          const userVotes = votesList.filter(v => v.userId === u.uid);

          userVotes.forEach(vote => {
            const winner = winnersList.find(w => w.categoryId === vote.categoryId);
            if (winner) {
              if (winner.nomineeId === vote.willWinNomineeId) {
                willWinScore += 2;
              }
              if (winner.nomineeId === vote.wantToWinNomineeId) {
                wantToWinScore += 1;
              }
            }
          });

          return {
            uid: u.uid,
            username: u.username,
            willWinScore,
            wantToWinScore,
            totalScore: willWinScore + wantToWinScore,
          };
        });

        setScores(calculatedScores);
      } catch (error) {
        console.error("Error fetching leaderboard data", error);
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  const rankedByTotal = [...scores].sort((a, b) => b.totalScore - a.totalScore);
  const rankedByWillWin = [...scores].sort((a, b) => b.willWinScore - a.willWinScore);
  const rankedByWantToWin = [...scores].sort((a, b) => b.wantToWinScore - a.wantToWinScore);

  return (
    <div className="max-w-6xl mx-auto p-4 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link href="/" className="inline-flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors mb-4 block">
            <ArrowLeft className="w-4 h-4 mr-1 inline" /> Voltar ao Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-amber-500" />
            <h1 className="text-3xl font-extrabold tracking-tight">Leaderboard (Placar)</h1>
          </div>
          <p className="text-zinc-500 mt-2">Acompanhe quem está liderando os bolões.</p>
        </div>
        <Link href="/users">
          <Button variant="outline" className="w-full sm:w-auto">
            <Users className="w-4 h-4 mr-2" /> Ver Detalhes dos Usuários
          </Button>
        </Link>
      </div>

      {scores.length === 0 ? (
        <div className="text-center py-10 text-zinc-500">Nenhum dado encontrado para gerar o placar.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* OVERALL SCORE */}
          <Card className="border-amber-200 dark:border-amber-900 shadow-md">
            <CardHeader className="bg-amber-50/50 dark:bg-amber-950/20 rounded-t-lg">
              <CardTitle className="text-xl text-amber-600 dark:text-amber-500 flex items-center gap-2">
                <Trophy className="w-5 h-5" /> Geral
              </CardTitle>
              <CardDescription>Mestre do Oscar (Soma Total)</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm text-left">
                <thead className="bg-zinc-50 dark:bg-zinc-900/50 border-y">
                  <tr>
                    <th className="px-4 py-3 font-medium text-zinc-500">Pos</th>
                    <th className="px-4 py-3 font-medium text-zinc-500">Usuário</th>
                    <th className="px-4 py-3 font-medium text-zinc-500 text-right">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {rankedByTotal.slice(0, 10).map((s, i) => (
                    <tr key={s.uid} className={s.uid === user.uid ? "bg-amber-50 dark:bg-amber-950/30" : "hover:bg-zinc-50 dark:hover:bg-zinc-900/50"}>
                      <td className="px-4 py-3 font-bold text-zinc-400">{i + 1}º</td>
                      <td className="px-4 py-3 font-medium truncate max-w-[120px]">{s.username}</td>
                      <td className="px-4 py-3 font-bold text-right text-amber-600 dark:text-amber-400">{s.totalScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* WILL WIN SCORE */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Vai Ganhar</CardTitle>
              <CardDescription>O Vidente (+2 pts cada)</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm text-left">
                <thead className="bg-zinc-50 dark:bg-zinc-900/50 border-y">
                  <tr>
                    <th className="px-4 py-3 font-medium text-zinc-500">Pos</th>
                    <th className="px-4 py-3 font-medium text-zinc-500">Usuário</th>
                    <th className="px-4 py-3 font-medium text-zinc-500 text-right">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {rankedByWillWin.slice(0, 10).map((s, i) => (
                    <tr key={s.uid} className={s.uid === user.uid ? "bg-zinc-100 dark:bg-zinc-800" : "hover:bg-zinc-50 dark:hover:bg-zinc-900/50"}>
                      <td className="px-4 py-3 font-bold text-zinc-400">{i + 1}º</td>
                      <td className="px-4 py-3 font-medium truncate max-w-[120px]">{s.username}</td>
                      <td className="px-4 py-3 font-bold text-right">{s.willWinScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* WANT TO WIN SCORE */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Quero que Ganhe</CardTitle>
              <CardDescription>O Sortudo (+1 pt cada)</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm text-left">
                <thead className="bg-zinc-50 dark:bg-zinc-900/50 border-y">
                  <tr>
                    <th className="px-4 py-3 font-medium text-zinc-500">Pos</th>
                    <th className="px-4 py-3 font-medium text-zinc-500">Usuário</th>
                    <th className="px-4 py-3 font-medium text-zinc-500 text-right">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {rankedByWantToWin.slice(0, 10).map((s, i) => (
                    <tr key={s.uid} className={s.uid === user.uid ? "bg-zinc-100 dark:bg-zinc-800" : "hover:bg-zinc-50 dark:hover:bg-zinc-900/50"}>
                      <td className="px-4 py-3 font-bold text-zinc-400">{i + 1}º</td>
                      <td className="px-4 py-3 font-medium truncate max-w-[120px]">{s.username}</td>
                      <td className="px-4 py-3 font-bold text-right">{s.wantToWinScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

        </div>
      )}
    </div>
  );
}
