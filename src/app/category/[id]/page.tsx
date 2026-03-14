"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs, query, setDoc, where } from "firebase/firestore";
import { Category, Nominee, Vote, Movie } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Award, Heart, ArrowLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, loading } = useAuth();
  const router = useRouter();

  const [category, setCategory] = useState<Category | null>(null);
  const [nominees, setNominees] = useState<(Nominee & { imageUrl?: string })[]>([]);
  const [voteRecord, setVoteRecord] = useState<Vote | null>(null);
  
  const [willWinId, setWillWinId] = useState<string | null>(null);
  const [wantToWinId, setWantToWinId] = useState<string | null>(null);

  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        // Fetch Category
        const catRef = doc(db, "categories", id);
        const catSnap = await getDoc(catRef);
        if (catSnap.exists()) {
          setCategory({ id: catSnap.id, ...catSnap.data() } as Category);
        } else {
          toast.error("Categoria não encontrada.");
          router.push("/");
          return;
        }

        // Fetch Nominees
        const nomQ = query(collection(db, "nominees"), where("categoryId", "==", id));
        const nomSnap = await getDocs(nomQ);
        const nomData = nomSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Nominee));
        
        // Fetch Associated Movies to get fresh Images
        if (nomData.length > 0) {
          const movieIds = Array.from(new Set(nomData.map(n => n.movieId).filter(Boolean)));
          
          if (movieIds.length > 0) {
            // Note: Firestore 'in' queries are limited to 10 items.
            // If categories grow beyond 10 nominees, we'd need to chunk this query or fetch all movies.
            // Given standard Oscar categories hold ~5-10, this is safe for MVP.
            const movChunk = movieIds.slice(0, 10);
            const movQ = query(collection(db, "movies"), where("id", "in", movChunk));
            const movSnap = await getDocs(movQ);
            
            const movieMap = new Map();
            movSnap.docs.forEach(d => {
              movieMap.set(d.id, d.data() as Movie);
            });
            
            // Merge Movie data into Nominees
            const mergedData = nomData.map(nom => {
              const mov = movieMap.get(nom.movieId);
              if (mov) {
                return { ...nom, imageUrl: mov.imageUrl } as (Nominee & { imageUrl?: string });
              }
              return nom as (Nominee & { imageUrl?: string });
            });
            setNominees(mergedData);
          } else {
             setNominees(nomData as (Nominee & { imageUrl?: string })[]);
          }
        } else {
          setNominees([]);
        }

        // Fetch User's Vote for this Category
        const voteQ = query(
          collection(db, "votes"),
          where("userId", "==", user.uid),
          where("categoryId", "==", id)
        );
        const voteSnap = await getDocs(voteQ);
        if (!voteSnap.empty) {
          const v = { id: voteSnap.docs[0].id, ...voteSnap.docs[0].data() } as Vote;
          setVoteRecord(v);
          setWillWinId(v.willWinNomineeId);
          setWantToWinId(v.wantToWinNomineeId);
        }
      } catch (error) {
        console.error(error);
        toast.error("Erro ao carregar dados.");
      } finally {
        setFetching(false);
      }
    };

    loadData();
  }, [id, user, router]);

  const handleSaveVotes = async () => {
    if (!user || !category) return;
    setSaving(true);
    try {
      const voteId = voteRecord?.id || `${user.uid}_${category.id}`;
      const voteRef = doc(db, "votes", voteId);
      
      const newVote: Vote = {
        id: voteId,
        userId: user.uid,
        categoryId: category.id,
        willWinNomineeId: willWinId,
        wantToWinNomineeId: wantToWinId,
      };

      await setDoc(voteRef, newVote);
      setVoteRecord(newVote);
      toast.success("Votos salvos com sucesso!");
      router.push("/");
    } catch (error) {
      console.error(error);
      const msg = error instanceof Error ? error.message : "Desconhecido";
      toast.error("Erro ao salvar votos: " + msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading || fetching) {
    return (
      <div className="max-w-3xl mx-auto p-4 space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-8 w-64" />
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!category || !user) return null;

  return (
    <div className="flex flex-col h-[calc(100dvh-73px)] max-w-3xl mx-auto w-full relative">
      <div className="shrink-0 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm z-10 px-4 pt-6 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors mb-4 block">
          <ArrowLeft className="w-4 h-4 mr-1 inline" /> Voltar
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-amber-500">{category.namePtBr}</h1>
          <p className="text-lg text-zinc-500">{category.nameEn}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="grid gap-4">
        {nominees.map((nom) => (
          <Card key={nom.id} className="overflow-hidden relative h-72 sm:h-80 group">
            {nom.imageUrl ? (
              <Image
                src={nom.imageUrl}
                alt={nom.movieNamePtBr}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 800px"
              />
            ) : (
              <div className="absolute inset-0 bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-500">
                Sem Imagem
              </div>
            )}
            
            {/* Dark Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />

            <CardContent className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-end">
              <div className="mb-4">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white drop-shadow-md">{nom.movieNamePtBr}</h3>
                <p className="text-sm sm:text-base text-zinc-300 drop-shadow-sm mb-2">{nom.movieNameEn}</p>
                {nom.nomineeName && (
                  <p className="text-md sm:text-lg font-medium text-amber-400 drop-shadow-sm">
                    Indicado: <span className="text-white">{nom.nomineeName}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 mt-auto">
                <Button
                  variant={willWinId === nom.id ? "default" : "outline"}
                  className={`w-full ${
                    willWinId === nom.id 
                      ? "bg-amber-500 hover:bg-amber-600 text-white border-amber-500" 
                      : "bg-black/40 text-white border-white/20 hover:bg-white/20"
                  } backdrop-blur-sm`}
                  onClick={() => setWillWinId(willWinId === nom.id ? null : nom.id)}
                >
                  <Award className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Quem vai ganhar</span>
                  <span className="sm:hidden">Vai ganhar</span>
                </Button>
                <Button
                  variant={wantToWinId === nom.id ? "default" : "outline"}
                  className={`w-full ${
                    wantToWinId === nom.id 
                      ? "bg-red-500 hover:bg-red-600 text-white border-red-500" 
                      : "bg-black/40 text-white border-white/20 hover:bg-white/20"
                  } backdrop-blur-sm`}
                  onClick={() => setWantToWinId(wantToWinId === nom.id ? null : nom.id)}
                >
                  <Heart className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Quero que ganhe</span>
                  <span className="sm:hidden">Quero q ganhe</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        </div>
      </div>

      <div className="shrink-0 p-4 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm border-t border-zinc-200 dark:border-zinc-800 z-10">
        <Button 
          size="lg" 
          className="w-full sm:max-w-xs sm:ml-auto block bg-black dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200" 
          onClick={handleSaveVotes} 
          disabled={saving}
        >
          {saving ? "Salvando..." : "Salvar Votos"}
        </Button>
      </div>
    </div>
  );
}
