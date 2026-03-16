import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { StatsCards } from "@/components/crm/stats-cards";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const statusConfig: Record<string, { label: string; className: string }> = {
  lead: { label: "Lead", className: "bg-blue-100 text-blue-700 border-blue-200" },
  prospect: { label: "Prospect", className: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  customer: { label: "Customer", className: "bg-green-100 text-green-700 border-green-200" },
  churned: { label: "Churned", className: "bg-gray-100 text-gray-600 border-gray-200" },
};

async function getStats() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: contacts } = await supabase
      .from("contacts")
      .select("id, status, created_at")
      .eq("user_id", user.id);

    if (!contacts) return { total: 0, customers: 0, leads: 0, prospects: 0, recent: [] };

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    const total = contacts.length;
    const customers = contacts.filter((c) => c.status === "customer").length;
    const prospects = contacts.filter((c) => c.status === "prospect").length;
    const leads = contacts.filter(
      (c) => c.status === "lead" && c.created_at >= startOfMonth
    ).length;

    return { total, customers, leads, prospects, recent: [] };
  } catch {
    return { total: 0, customers: 0, leads: 0, prospects: 0, recent: [] };
  }
}

async function getRecentContacts() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    const { data } = await supabase
      .from("contacts")
      .select("id, first_name, last_name, email, company, status, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5);

    return data ?? [];
  } catch {
    return [];
  }
}

export default async function DashboardPage() {
  const [stats, recentContacts] = await Promise.all([
    getStats(),
    getRecentContacts(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            Welcome back! Here&apos;s an overview of your CRM.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/contacts">
              View All Contacts
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/contacts?new=1">
              <PlusCircle className="mr-1 h-4 w-4" />
              Add Contact
            </Link>
          </Button>
        </div>
      </div>

      <StatsCards
        totalContacts={stats?.total ?? 0}
        activeCustomers={stats?.customers ?? 0}
        newLeadsThisMonth={stats?.leads ?? 0}
        prospects={stats?.prospects ?? 0}
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Contacts</CardTitle>
            <CardDescription>Last 5 contacts added to your CRM</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/contacts">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentContacts.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground text-sm">
              No contacts yet.{" "}
              <Link href="/contacts?new=1" className="underline hover:text-foreground">
                Add your first contact
              </Link>
              .
            </div>
          ) : (
            <div className="space-y-2">
              {recentContacts.map((contact) => {
                const status = statusConfig[contact.status] ?? statusConfig.lead;
                return (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div>
                      <p className="font-medium text-sm">
                        {contact.first_name} {contact.last_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {contact.email} {contact.company ? `· ${contact.company}` : ""}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn("text-xs font-medium", status.className)}
                    >
                      {status.label}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
