"use client";
import { useState, useEffect } from "react";
import { Pencil, Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import supabase from "@/lib/supabase/client";

interface Category {
  id: string;
  name: string;
}

interface Note {
  id: string;
  title: string;
  description: string;
  created_at: string;
  is_favorite?: boolean;
  category_id?: string;
  categories?: Category;
}

interface NotesContainerProps {
  searchQuery?: string;
}

const NOTE_STYLES = [
  {
    bg: "bg-gradient-to-br from-amber-50 to-orange-100",
    accent: "bg-amber-400",
  },
  { bg: "bg-gradient-to-br from-rose-50 to-pink-100", accent: "bg-rose-400" },
  {
    bg: "bg-gradient-to-br from-violet-50 to-purple-100",
    accent: "bg-violet-400",
  },
  { bg: "bg-gradient-to-br from-cyan-50 to-teal-100", accent: "bg-cyan-400" },
  { bg: "bg-gradient-to-br from-lime-50 to-green-100", accent: "bg-lime-500" },
  { bg: "bg-gradient-to-br from-sky-50 to-blue-100", accent: "bg-sky-400" },
];

export default function NotesContainer({
  searchQuery = "",
}: NotesContainerProps) {
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  console.log(notes);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        const userId = user?.id;

        const { data, error: notesError } = await supabase
          .from("notes")
          .select("*, categories(*)")
          .eq("user_id", userId);

        if (notesError) {
          setError(notesError.message);
          return;
        }

        setNotes(data ?? []);
      } catch (error) {
        setError((error as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  const filteredNotes = notes.filter(
    (note) =>
      note.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.title?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  if (error) {
    return (
      <p className="text-red-500">Error: No se pudieron cargar las notas</p>
    );
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-44 rounded-3xl bg-white/50 animate-pulse" />
        ))}
      </div>
    );
  }

  if (filteredNotes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4">
          <Pencil className="h-6 w-6 text-slate-300" />
        </div>
        <p className="text-lg font-medium text-slate-600">No hay notas</p>
        <p className="text-sm mt-1 text-slate-400">Crea tu primera nota</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {filteredNotes.map((note, index) => {
        const style = NOTE_STYLES[index % NOTE_STYLES.length];
        return (
          <div
            key={note.id}
            onClick={() => router.push(`/notes/${note.id}`)}
            className={`${style.bg} rounded-2xl p-6 min-h-[200px] flex flex-col relative group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-white/60`}
          >
            {/* Accent bar */}
            <div
              className={`absolute top-0 left-6 right-6 h-1 ${style.accent} rounded-b-full`}
            />

            {/* Header */}
            <div className="flex items-start justify-between mb-4 mt-2">
              {/* Category Badge */}
              {note.categories && (
                <span className="text-xs font-medium bg-white/80 backdrop-blur-sm text-slate-700 px-3 py-1.5 rounded-lg shadow-sm">
                  {note.categories.name}
                </span>
              )}

              {/* Favorite Heart */}
              {note.is_favorite && (
                <Heart className="size-5 fill-slate-800 text-slate-800" />
              )}
            </div>

            {/* Title */}
            <h3 className="font-semibold text-slate-900 text-lg leading-snug line-clamp-2 mb-2">
              {note.title}
            </h3>

            {/* Description preview */}
            <p className="text-sm text-slate-600 line-clamp-2 flex-1">
              {note.description}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-900/5">
              <span className="text-xs text-slate-500 font-medium">
                {formatDate(note.created_at)}
              </span>
              <button className="w-8 h-8 rounded-lg bg-white/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-white shadow-sm">
                <Pencil className="h-4 w-4 text-slate-700" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
