"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { Category, Nominee, Movie, Winner } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [allNominees, setAllNominees] = useState<Nominee[]>([]);
  
  // Category Form State
  const [catNamePtBr, setCatNamePtBr] = useState("");
  const [catNameEn, setCatNameEn] = useState("");
  const [catOrder, setCatOrder] = useState("1");
  const [catLoading, setCatLoading] = useState(false);

  // Movie Form State
  const [movNamePtBr, setMovNamePtBr] = useState("");
  const [movNameEn, setMovNameEn] = useState("");
  const [movImageUrl, setMovImageUrl] = useState("");
  const [movLoading, setMovLoading] = useState(false);

  // Nominee Form State
  const [nomCategoryId, setNomCategoryId] = useState("");
  const [nomMovieId, setNomMovieId] = useState("");
  const [nomName, setNomName] = useState("");
  const [nomLoading, setNomLoading] = useState(false);

  // Winner Form State
  const [winCategoryId, setWinCategoryId] = useState("");
  const [winNomineeId, setWinNomineeId] = useState("");
  const [winLoading, setWinLoading] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (user.username !== "admin") {
        router.push("/");
      }
    }
  }, [user, loading, router]);

  const loadData = async () => {
    try {
      const [catSnap, movSnap, nomSnap] = await Promise.all([
        getDocs(collection(db, "categories")),
        getDocs(collection(db, "movies")),
        getDocs(collection(db, "nominees")),
      ]);
      setCategories(catSnap.docs.map(d => d.data() as Category).sort((a, b) => a.order - b.order));
      setMovies(movSnap.docs.map(d => d.data() as Movie).sort((a, b) => a.namePtBr.localeCompare(b.namePtBr)));
      setAllNominees(nomSnap.docs.map(d => d.data() as Nominee));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catNamePtBr || !catNameEn) return toast.error("Preencha os nomes da categoria");
    
    setCatLoading(true);
    try {
      // Create a URL-friendly ID from the English name (e.g., "Best Picture" -> "best-picture")
      const catId = catNameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const newCat: Category = {
        id: catId,
        namePtBr: catNamePtBr,
        nameEn: catNameEn,
        order: parseInt(catOrder) || 99,
      };
      
      await setDoc(doc(db, "categories", catId), newCat);
      toast.success("Categoria registrada com sucesso!");
      
      setCatNamePtBr("");
      setCatNameEn("");
      setCatOrder(String(parseInt(catOrder) + 1));
      loadData();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao salvar categoria");
    } finally {
      setCatLoading(false);
    }
  };

  const handleAddMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!movNamePtBr || !movNameEn) return toast.error("Preencha os nomes do filme");
    
    setMovLoading(true);
    try {
      // e.g. "Dune Part Two" -> "dune-part-two"
      const movId = movNameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const newMovie: Movie = {
        id: movId,
        namePtBr: movNamePtBr,
        nameEn: movNameEn,
        imageUrl: movImageUrl || undefined,
      };
      
      await setDoc(doc(db, "movies", movId), newMovie);
      toast.success("Filme registrado com sucesso!");
      
      setMovNamePtBr("");
      setMovNameEn("");
      setMovImageUrl("");
      loadData();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao salvar filme");
    } finally {
      setMovLoading(false);
    }
  };

  const handleAddNominee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomCategoryId || !nomMovieId) {
      return toast.error("Selecione Categoria e Filme");
    }

    setNomLoading(true);
    try {
      const selectedMovie = movies.find(m => m.id === nomMovieId);
      if (!selectedMovie) throw new Error("Filme não encontrado");

      const nomId = `${nomCategoryId}-${nomMovieId}-${Date.now()}`;
      const newNom: Nominee = {
        id: nomId,
        categoryId: nomCategoryId,
        movieId: nomMovieId,
        movieNamePtBr: selectedMovie.namePtBr,
        movieNameEn: selectedMovie.nameEn,
        nomineeName: nomName, // Might be empty if the movie itself is the nominee
      };

      await setDoc(doc(db, "nominees", nomId), newNom);
      toast.success("Indicado registrado com sucesso!");
      
      setNomMovieId("");
      setNomName("");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao salvar indicado");
    } finally {
      setNomLoading(false);
    }
  };

  const handleAddWinner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!winCategoryId || !winNomineeId) {
      return toast.error("Selecione Categoria e Vencedor");
    }

    setWinLoading(true);
    try {
      const newWinner: Winner = {
        id: winCategoryId, // Document ID matches category ID
        categoryId: winCategoryId,
        nomineeId: winNomineeId,
      };

      await setDoc(doc(db, "winners", winCategoryId), newWinner);
      toast.success("Vencedor registrado com sucesso!");
      
      setWinCategoryId("");
      setWinNomineeId("");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao salvar vencedor");
    } finally {
      setWinLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto p-4 py-8 space-y-8">
      <div>
        <Link href="/" className="inline-flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" /> Voltar ao Dashboard
        </Link>
        <h1 className="text-3xl font-extrabold tracking-tight">Painel de Administração</h1>
        <p className="text-zinc-500">Cadastre novas categorias e indicados manualmente.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* CATEGORY FORM */}
        <Card>
          <CardHeader>
            <CardTitle>Nova Categoria</CardTitle>
            <CardDescription>Cadastre uma categoria do Oscar</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div className="space-y-2">
                <Label>Nome (PT-BR)</Label>
                <Input placeholder="Ex: Melhor Filme" value={catNamePtBr} onChange={e => setCatNamePtBr(e.target.value)} disabled={catLoading} />
              </div>
              <div className="space-y-2">
                <Label>Nome (Inglês)</Label>
                <Input placeholder="Ex: Best Picture" value={catNameEn} onChange={e => setCatNameEn(e.target.value)} disabled={catLoading} />
              </div>
              <div className="space-y-2">
                <Label>Ordem de exibição</Label>
                <Input type="number" placeholder="1" value={catOrder} onChange={e => setCatOrder(e.target.value)} disabled={catLoading} />
              </div>
              <Button type="submit" className="w-full" disabled={catLoading}>
                {catLoading ? "Salvando..." : "Salvar Categoria"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* MOVIE FORM */}
        <Card>
          <CardHeader>
            <CardTitle>Novo Filme</CardTitle>
            <CardDescription>Cadastre um filme no banco de dados</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddMovie} className="space-y-4">
              <div className="space-y-2">
                <Label>Nome (PT-BR)</Label>
                <Input placeholder="Ex: Duna: Parte Dois" value={movNamePtBr} onChange={e => setMovNamePtBr(e.target.value)} disabled={movLoading} />
              </div>
              <div className="space-y-2">
                <Label>Nome (Inglês)</Label>
                <Input placeholder="Ex: Dune: Part Two" value={movNameEn} onChange={e => setMovNameEn(e.target.value)} disabled={movLoading} />
              </div>
              <div className="space-y-2">
                <Label>URL da Imagem (Pôster)</Label>
                <Input placeholder="https://..." value={movImageUrl} onChange={e => setMovImageUrl(e.target.value)} disabled={movLoading} />
              </div>
              <Button type="submit" className="w-full" disabled={movLoading}>
                {movLoading ? "Salvando..." : "Salvar Filme"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* NOMINEE FORM */}
        <Card>
          <CardHeader>
            <CardTitle>Novo Indicado</CardTitle>
            <CardDescription>Adicione um filme/pessoa a uma categoria</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddNominee} className="space-y-4">
              <div className="space-y-2">
                <Label>Categoria</Label>
                <select 
                  className="flex h-9 w-full rounded-md border border-stone-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:focus-visible:ring-stone-300"
                  value={nomCategoryId}
                  onChange={e => setNomCategoryId(e.target.value)}
                  disabled={nomLoading || categories.length === 0}
                >
                  <option value="">Selecione uma categoria...</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.namePtBr}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Filme</Label>
                <select 
                  className="flex h-9 w-full rounded-md border border-stone-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:focus-visible:ring-stone-300"
                  value={nomMovieId}
                  onChange={e => {
                    const selectedId = e.target.value;
                    setNomMovieId(selectedId);
                    
                    // Auto-fill nominee name if it's currently empty
                    if (selectedId && !nomName) {
                      const movie = movies.find(m => m.id === selectedId);
                      if (movie) setNomName(movie.namePtBr);
                    }
                  }}
                  disabled={nomLoading || movies.length === 0}
                >
                  <option value="">Selecione um filme...</option>
                  {movies.map(m => <option key={m.id} value={m.id}>{m.namePtBr}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Nome do Indicado (Pessoa/Estúdio - Opcional)</Label>
                <Input placeholder="Ex: Denis Villeneuve (deixe vazio se for o próprio filme)" value={nomName} onChange={e => setNomName(e.target.value)} disabled={nomLoading} />
              </div>
              <Button type="submit" className="w-full" disabled={nomLoading}>
                {nomLoading ? "Salvando..." : "Salvar Indicado"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* WINNER FORM */}
        <Card>
          <CardHeader>
            <CardTitle>Definir Vencedor</CardTitle>
            <CardDescription>Registre o ganhador oficial para calcular os pontos</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddWinner} className="space-y-4">
              <div className="space-y-2">
                <Label>Categoria</Label>
                <select 
                  className="flex h-9 w-full rounded-md border border-stone-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:focus-visible:ring-stone-300"
                  value={winCategoryId}
                  onChange={e => {
                    setWinCategoryId(e.target.value);
                    setWinNomineeId(""); // Reset nominee when category changes
                  }}
                  disabled={winLoading || categories.length === 0}
                >
                  <option value="">Selecione uma categoria...</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.namePtBr}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Vencedor Oficial</Label>
                <select 
                  className="flex h-9 w-full rounded-md border border-stone-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:focus-visible:ring-stone-300"
                  value={winNomineeId}
                  onChange={e => setWinNomineeId(e.target.value)}
                  disabled={winLoading || !winCategoryId || allNominees.filter(n => n.categoryId === winCategoryId).length === 0}
                >
                  <option value="">Selecione quem ganhou...</option>
                  {allNominees
                    .filter(n => n.categoryId === winCategoryId)
                    .map(n => (
                    <option key={n.id} value={n.id}>
                      {n.movieNamePtBr} {n.nomineeName ? `- ${n.nomineeName}` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-white" disabled={winLoading}>
                {winLoading ? "Salvando..." : "Salvar Vencedor"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
