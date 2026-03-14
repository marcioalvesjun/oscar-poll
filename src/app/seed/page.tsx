"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { collection, doc, writeBatch } from "firebase/firestore";
import { Button } from "@/components/ui/button";

const categories = [
  { id: "best-picture", namePtBr: "Melhor Filme", nameEn: "Best Picture", order: 1 },
  { id: "best-director", namePtBr: "Melhor Direção", nameEn: "Best Director", order: 2 },
  { id: "best-actor", namePtBr: "Melhor Ator", nameEn: "Best Actor", order: 3 },
  { id: "best-actress", namePtBr: "Melhor Atriz", nameEn: "Best Actress", order: 4 },
];

const nominees = [
  // Best Picture
  { id: "bp-1", categoryId: "best-picture", movieNamePtBr: "Duna: Parte Três", movieNameEn: "Dune: Part Three", nomineeName: "Denis Villeneuve", imageUrl: "https://via.placeholder.com/150" },
  { id: "bp-2", categoryId: "best-picture", movieNamePtBr: "Avatar: Fogo e Cinzas", movieNameEn: "Avatar: Fire and Ash", nomineeName: "James Cameron", imageUrl: "https://via.placeholder.com/150" },
  { id: "bp-3", categoryId: "best-picture", movieNamePtBr: "Projeto Hail Mary", movieNameEn: "Project Hail Mary", nomineeName: "Phil Lord, Christopher Miller", imageUrl: "https://via.placeholder.com/150" },
  
  // Best Director
  { id: "bd-1", categoryId: "best-director", movieNamePtBr: "Duna: Parte Três", movieNameEn: "Dune: Part Three", nomineeName: "Denis Villeneuve", imageUrl: "https://via.placeholder.com/150" },
  { id: "bd-2", categoryId: "best-director", movieNamePtBr: "Avatar: Fogo e Cinzas", movieNameEn: "Avatar: Fire and Ash", nomineeName: "James Cameron", imageUrl: "https://via.placeholder.com/150" },
  
  // Best Actor
  { id: "ba-1", categoryId: "best-actor", movieNamePtBr: "Projeto Hail Mary", movieNameEn: "Project Hail Mary", nomineeName: "Ryan Gosling", imageUrl: "https://via.placeholder.com/150" },
  { id: "ba-2", categoryId: "best-actor", movieNamePtBr: "Duna: Parte Três", movieNameEn: "Dune: Part Three", nomineeName: "Timothée Chalamet", imageUrl: "https://via.placeholder.com/150" },

  // Best Actress
  { id: "bact-1", categoryId: "best-actress", movieNamePtBr: "Duna: Parte Três", movieNameEn: "Dune: Part Three", nomineeName: "Zendaya", imageUrl: "https://via.placeholder.com/150" },
];

export default function SeedPage() {
  const [status, setStatus] = useState("Idle");

  const handleSeed = async () => {
    setStatus("Seeding...");
    try {
      const batch = writeBatch(db);

      categories.forEach((cat) => {
        const ref = doc(collection(db, "categories"), cat.id);
        batch.set(ref, cat);
      });

      nominees.forEach((nom) => {
        const ref = doc(collection(db, "nominees"), nom.id);
        batch.set(ref, nom);
      });

      await batch.commit();
      setStatus("Successfully populated data!");
    } catch (error) {
      console.error(error);
      const msg = error instanceof Error ? error.message : "Desconhecido";
      setStatus("Error: " + msg);
    }
  };

  return (
    <div className="p-8 max-w-md mx-auto mt-20 text-center space-y-4 border rounded-xl">
      <h1 className="text-2xl font-bold">Seed Database</h1>
      <p className="text-sm text-muted-foreground">This will wipe/overwrite the categories and nominees with dummy 2026 data.</p>
      <Button onClick={handleSeed} className="w-full">
        Run Seeder
      </Button>
      <p className="font-mono text-sm">{status}</p>
    </div>
  );
}
