"use client";

import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";
import { Ticket, Eye, EyeOff, ShieldAlert } from "lucide-react";
import Link from "next/link";

export function Navbar() {
  const { user, logout, updateUserPassword } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [open, setOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) return toast.error("A nova senha deve ter pelo menos 6 caracteres");
    
    setIsChangingPassword(true);
    try {
      await updateUserPassword(newPassword);
      toast.success("Senha alterada com sucesso!");
      setOpen(false);
      setNewPassword("");
    } catch {
      toast.error("Erro ao alterar senha. Talvez seja necessário fazer login novamente.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <nav className="border-b bg-white dark:bg-zinc-950 p-4 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-lg">
          <Ticket className="w-6 h-6 text-amber-500" />
          Oscar Poll 2026
        </div>
        
        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-600 dark:text-zinc-400 font-medium hidden sm:inline-block">
            {user.username}
          </span>
          {user.username === "admin" && (
            <Link href="/admin">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                <ShieldAlert className="w-4 h-4 mr-2" /> Admin
              </Button>
            </Link>
          )}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-950 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-stone-200 bg-white hover:bg-stone-100 hover:text-stone-900 h-9 px-3">
              Mudar Senha
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <form onSubmit={handleChangePassword}>
                <DialogHeader>
                  <DialogTitle>Mudar Senha</DialogTitle>
                  <DialogDescription>
                    Digite sua nova senha abaixo. Deve ter pelo menos 6 caracteres.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="new-password" className="text-right">
                      Nova Senha
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="new-password"
                        type={showPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isChangingPassword}>
                    {isChangingPassword ? "Salvando..." : "Salvar alterações"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          
          <Button variant="destructive" size="sm" onClick={logout}>
            Sair
          </Button>
        </div>
      </div>
    </nav>
  );
}
