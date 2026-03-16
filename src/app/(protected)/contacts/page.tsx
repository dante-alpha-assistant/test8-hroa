"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ContactsTable } from "@/components/crm/contacts-table";
import {
  ContactFormDialog,
  type Contact,
  type ContactFormData,
} from "@/components/crm/contact-form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlusCircle, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function ContactsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editContact, setEditContact] = useState<Contact | null>(null);
  const [deleteContact, setDeleteContact] = useState<Contact | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/contacts");
      const json = await res.json();
      setContacts(json.contacts ?? []);
    } catch {
      setContacts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // Open "add" dialog if ?new=1 is in URL
  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditContact(null);
      setFormOpen(true);
      // Remove the param so refresh doesn't re-open
      router.replace("/contacts");
    }
  }, [searchParams, router]);

  const filtered = contacts.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.first_name.toLowerCase().includes(q) ||
      c.last_name.toLowerCase().includes(q) ||
      (c.email ?? "").toLowerCase().includes(q) ||
      (c.company ?? "").toLowerCase().includes(q)
    );
  });

  async function handleSubmit(data: ContactFormData) {
    if (editContact) {
      const res = await fetch(`/api/contacts/${editContact.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update contact");
    } else {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create contact");
    }
    await fetchContacts();
  }

  async function handleDelete() {
    if (!deleteContact) return;
    setDeleteLoading(true);
    try {
      await fetch(`/api/contacts/${deleteContact.id}`, { method: "DELETE" });
      await fetchContacts();
      setDeleteContact(null);
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contacts</h1>
          <p className="text-muted-foreground text-sm">
            Manage your customers and leads.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setEditContact(null);
            setFormOpen(true);
          }}
        >
          <PlusCircle className="mr-1 h-4 w-4" />
          Add Contact
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search contacts…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8"
        />
      </div>

      <div className="rounded-xl border bg-card">
        {loading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            Loading contacts…
          </div>
        ) : (
          <ContactsTable
            contacts={filtered}
            onEdit={(c) => {
              setEditContact(c);
              setFormOpen(true);
            }}
            onDelete={(c) => setDeleteContact(c)}
          />
        )}
      </div>

      <ContactFormDialog
        open={formOpen}
        onOpenChange={(v) => {
          setFormOpen(v);
          if (!v) setEditContact(null);
        }}
        contact={editContact}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation */}
      <Dialog
        open={!!deleteContact}
        onOpenChange={(v) => !v && setDeleteContact(null)}
      >
        <DialogContent className="sm:max-w-[360px]">
          <DialogHeader>
            <DialogTitle>Delete Contact</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">
              {deleteContact?.first_name} {deleteContact?.last_name}
            </span>
            ? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteContact(null)}
              disabled={deleteLoading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteLoading}
            >
              {deleteLoading ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
