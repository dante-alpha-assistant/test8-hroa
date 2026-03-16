import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, TrendingUp, Target } from "lucide-react";

interface StatsCardsProps {
  totalContacts: number;
  activeCustomers: number;
  newLeadsThisMonth: number;
  prospects: number;
}

export function StatsCards({
  totalContacts,
  activeCustomers,
  newLeadsThisMonth,
  prospects,
}: StatsCardsProps) {
  const stats = [
    {
      title: "Total Contacts",
      value: totalContacts,
      icon: Users,
      description: "All contacts in your CRM",
    },
    {
      title: "Active Customers",
      value: activeCustomers,
      icon: UserCheck,
      description: "Contacts with customer status",
    },
    {
      title: "New Leads (Month)",
      value: newLeadsThisMonth,
      icon: TrendingUp,
      description: "Leads added this month",
    },
    {
      title: "Prospects",
      value: prospects,
      icon: Target,
      description: "Contacts in prospect stage",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
