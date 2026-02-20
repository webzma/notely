"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod/v4";
import supabase from "@/lib/supabase/client";

interface Category {
  id: string;
  name: string;
}

import { Plus } from "lucide-react";

const formSchema = z.object({
  titulo: z
    .string()
    .min(5, "El título debe tener al menos 5 caracteres.")
    .max(32, "El título debe tener como máximo 32 caracteres."),
  descripcion: z
    .string()
    .min(20, "La descripción debe tener al menos 20 caracteres.")
    .max(100, "La descripción debe tener como máximo 100 caracteres."),
  categoria: z.string().min(1, "Debes seleccionar una categoría."),
});

interface CreateNoteFormProps {
  onSuccess?: () => void;
}

async function createNote(data: {
  titulo: string;
  descripcion: string;
  categoria: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.log("User not authenticated");
    return;
  }

  const { data: note, error } = await supabase.from("notes").insert({
    title: data.titulo,
    description: data.descripcion,
    category_id: 1,
    priority: 2,
    user_id: user.id,
    is_favorite: false,
  });

  if (error) {
    console.log(error.message);
  }
}

export function CreateNoteForm({ onSuccess }: CreateNoteFormProps) {
  const [categories, setCategories] = React.useState<Category[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema as any),
    defaultValues: {
      titulo: "",
      descripcion: "",
      categoria: "",
    },
  });

  function onSubmit(data: z.infer<typeof formSchema>) {
    console.log(data);
    toast("Has enviado los siguientes valores:", {
      description: (
        <pre className="bg-code text-code-foreground mt-2 w-[320px] overflow-x-auto rounded-md p-4">
          <code>{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
      position: "bottom-right",
      classNames: {
        content: "flex flex-col gap-2",
      },
      style: {
        "--border-radius": "calc(var(--radius)  + 4px)",
      } as React.CSSProperties,
    });
    onSuccess?.();
    createNote(data);
  }

  React.useEffect(() => {
    const fetchCategories = async () => {
      const { data: categories, error } = await supabase
        .from("categories")
        .select("*");

      if (error) {
        console.log(error.message);
      }

      if (categories) {
        setCategories(categories);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-linear-to-br from-violet-500 to-indigo-600 rounded-xl flex items-center justify-center mx-auto shadow-lg shadow-violet-500/20">
          <Plus className="h-6 w-6 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Crear Nueva Nota</h2>
        <p className="text-slate-500 text-sm">
          Comienza a organizar tus ideas y pensamientos
        </p>
      </div>

      {/* Form */}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Título</label>
          <input
            {...form.register("titulo")}
            type="text"
            placeholder="Mi nueva nota"
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all duration-200 placeholder:text-slate-400"
          />
          {form.formState.errors.titulo && (
            <p className="text-red-500 text-xs">
              {form.formState.errors.titulo.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Descripción
          </label>
          <div className="relative">
            <textarea
              {...form.register("descripcion")}
              placeholder="Escribe el contenido de tu nota aquí..."
              rows={4}
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all duration-200 placeholder:text-slate-400 resize-none"
            />
            <div className="absolute bottom-3 right-3 text-xs text-slate-400">
              {form.watch("descripcion").length}/100
            </div>
          </div>
          {form.formState.errors.descripcion && (
            <p className="text-red-500 text-xs">
              {form.formState.errors.descripcion.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Categoría
          </label>
          <select
            {...form.register("categoria")}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all duration-200 text-slate-700"
          >
            <option value="">Selecciona una categoría</option>
            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
          {form.formState.errors.categoria && (
            <p className="text-red-500 text-xs">
              {form.formState.errors.categoria.message}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={() => form.reset()}
            className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-all duration-200"
          >
            Limpiar
          </button>
          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="flex-1 px-4 py-3 bg-linear-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white font-medium rounded-xl shadow-lg shadow-violet-500/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {form.formState.isSubmitting ? "Creando..." : "Crear Nota"}
          </button>
        </div>
      </form>
    </div>
  );
}
