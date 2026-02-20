"use client";

import { useState, useEffect } from "react";
import NotesContainer from "@/components/notes-container";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Search,
  LayoutGrid,
  Clock,
  Sparkles,
  StickyNote,
  LogOut,
  User,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreateNoteForm } from "@/components/create-note-form";
import { Button } from "@/components/ui/button";
import supabase from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface Categories {
  id: number;
  name: string;
}

export default function HomePage() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [categories, setCategories] = useState<Categories[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        setUserEmail(user.email || null);
      }
    };
    const getCategories = async () => {
      setCategoriesLoading(true);
      const { data: categories, error } = await supabase
        .from("categories")
        .select("*");

      if (error) throw Error("Error fetching categories");

      if (categories) {
        setCategories(categories);
      }
      setCategoriesLoading(false);
    };
    getUser();
    getCategories();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20">
                <StickyNote className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">Notely</span>
            </div>

            {/* Search */}
            <div className="relative w-96 hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Buscar en tus notas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 h-11 bg-slate-50 border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all duration-200"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button className="h-11 px-5 bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white font-medium rounded-xl shadow-lg shadow-violet-500/20 transition-all duration-200 hover:shadow-xl hover:shadow-violet-500/30">
                    <Plus className="h-4 w-4 mr-2" />
                    Nueva Nota
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogTitle>Nueva Nota</DialogTitle>
                  <CreateNoteForm onSuccess={() => setOpen(false)} />
                </DialogContent>
              </Dialog>

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all duration-200"
                >
                  <User className="h-4 w-4 text-slate-600" />
                  <span className="text-sm text-slate-700 max-w-[120px] truncate">
                    {userEmail}
                  </span>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-50">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Cerrar Sesión
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="mb-10">
          <div className="flex items-center gap-2 text-violet-600 mb-2">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">Tu espacio creativo</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight mb-2">
            Bienvenido de vuelta
          </h1>
          <p className="text-lg text-slate-500">
            Captura ideas, organiza pensamientos y nunca olvides lo importante.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-3 mb-8 overflow-x-auto pb-2">
          {categoriesLoading
            ? // Loading skeletons
              [...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-10 w-24 bg-white border border-slate-200 rounded-xl animate-pulse"
                />
              ))
            : categories.map((category: Categories) => (
                <button
                  key={category.id}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
                >
                  {category.name}
                </button>
              ))}
        </div>

        {/* Section Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-slate-500">
            <Clock className="h-4 w-4" />
            <h2 className="text-sm font-medium">Recientes</h2>
          </div>
          <button className="text-sm text-violet-600 hover:text-violet-700 font-medium transition-colors">
            Ver todas →
          </button>
        </div>

        {/* Notes Grid */}
        <NotesContainer searchQuery={searchQuery} />
      </main>
    </div>
  );
}
