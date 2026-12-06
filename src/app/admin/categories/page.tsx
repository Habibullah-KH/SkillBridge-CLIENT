"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FolderPlus, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CategoryIcon } from "@/components/shared/category-icon";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { adminApi, getErrorMessage, publicApi } from "@/lib/api";
import { categorySchema } from "@/lib/schemas";
import type { Category } from "@/types";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await publicApi.getCategories()).data ?? [],
  });

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Category | null>(null);

  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [icon, setIcon] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  function openCreateModal() {
    setEditingCategory(null);
    setName("");
    setSlug("");
    setIcon("");
    setDescription("");
    setSlugTouched(false);
    setFieldErrors({});
    setModalOpen(true);
  }

  function openEditModal(category: Category) {
    setEditingCategory(category);
    setName(category.name);
    setSlug(category.slug);
    setIcon(category.icon || "");
    setDescription(category.description || "");
    setSlugTouched(true);
    setFieldErrors({});
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: async (payload: {
      name: string;
      slug: string;
      icon?: string;
      description?: string;
    }) => {
      if (editingCategory) {
        return adminApi.updateCategory(editingCategory.id, payload);
      }
      return adminApi.createCategory(payload);
    },
    onSuccess: async () => {
      toast.success(
        editingCategory ? "Category updated." : "Category created successfully."
      );
      setModalOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["categories"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "stats"] }),
      ]);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Unable to save category."));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteCategory(id),
    onSuccess: async () => {
      toast.success("Category deleted.");
      setDeleteTarget(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["categories"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "stats"] }),
      ]);
    },
    onError: (err) => {
      setDeleteTarget(null);
      toast.error(
        getErrorMessage(
          err,
          "Cannot delete category because tutors are still assigned to it."
        )
      );
    },
  });

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});

    const parsed = categorySchema.safeParse({
      name,
      slug,
      icon,
      description,
    });

    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    saveMutation.mutate({
      name: parsed.data.name,
      slug: parsed.data.slug,
      icon: parsed.data.icon || undefined,
      description: parsed.data.description || undefined,
    });
  }

  const categories = categoriesQuery.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-4xl font-bold text-on-surface">
            Categories Manager
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Create, edit, and organize subject categories across the marketplace.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreateModal}
          className="h-10 px-4 font-semibold text-sm gap-2 self-start shadow-xs"
        >
          <Plus className="size-4" aria-hidden="true" />
          Create Category
        </Button>
      </div>

      {categoriesQuery.isLoading ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 space-y-3 animate-pulse">
          <div className="h-10 rounded bg-surface-container-low" />
          <div className="h-12 rounded bg-surface-container-low" />
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderPlus}
          title="No categories created yet"
          description="Add your first subject category so tutors can list their specialties."
          actionLabel="Create Category"
          onAction={openCreateModal}
        />
      ) : (
        <div className="w-full overflow-x-auto bg-surface-container-lowest border border-outline-variant rounded-md shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low/60">
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Icon &amp; Name
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Slug
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant"
                >
                  Description
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 font-semibold text-xs text-on-surface-variant text-right"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-surface-container-low/40">
                  <td className="px-4 py-3.5 font-medium text-sm text-on-surface">
                    <div className="flex items-center gap-2.5">
                      <span className="size-8 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0">
                        <CategoryIcon
                          icon={cat.icon}
                          slug={cat.slug}
                          className="size-4"
                        />
                      </span>
                      <span>{cat.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-on-surface-variant">
                    {cat.slug}
                  </td>
                  <td className="px-4 py-3.5 font-body text-sm text-on-surface-variant max-w-md truncate">
                    {cat.description || "—"}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(cat)}
                      className="inline-flex items-center gap-1 font-semibold text-xs text-primary hover:underline"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="inline-flex items-center gap-1 font-semibold text-xs text-on-error-container hover:underline"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Category Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-headline text-xl font-bold text-on-surface">
              {editingCategory ? "Edit Category" : "Create Category"}
            </DialogTitle>
            <DialogDescription className="font-body text-sm text-on-surface-variant">
              Configure the display name, URL slug, icon key, and short description.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cat-name" className="text-xs font-semibold text-on-surface">
                Category Name
              </Label>
              <Input
                id="cat-name"
                type="text"
                placeholder="e.g. Data Science"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
                className="h-10 bg-surface-container-lowest"
              />
              {fieldErrors.name && (
                <p className="text-xs text-error font-medium">{fieldErrors.name}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cat-slug" className="text-xs font-semibold text-on-surface">
                Slug
              </Label>
              <Input
                id="cat-slug"
                type="text"
                placeholder="data-science"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                aria-invalid={Boolean(fieldErrors.slug)}
                className="h-10 font-mono text-sm bg-surface-container-lowest"
              />
              {fieldErrors.slug && (
                <p className="text-xs text-error font-medium">{fieldErrors.slug}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cat-icon" className="text-xs font-semibold text-on-surface">
                Icon Keyword <span className="text-outline font-normal">(optional)</span>
              </Label>
              <Input
                id="cat-icon"
                type="text"
                placeholder="e.g. calculate, code, translate, science, analytics"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="h-10 font-mono text-sm bg-surface-container-lowest"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cat-desc" className="text-xs font-semibold text-on-surface">
                Description
              </Label>
              <Textarea
                id="cat-desc"
                rows={2}
                placeholder="Short description for marketplace cards..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-surface-container-lowest"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={saveMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending && (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                )}
                Save Category
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete "${deleteTarget?.name}"?`}
        description="Categories that still have assigned tutor profiles cannot be deleted until those tutors are reassigned."
        confirmLabel="Delete Category"
        variant="destructive"
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </div>
  );
}
