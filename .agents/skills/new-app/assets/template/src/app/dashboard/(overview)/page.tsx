import Container from "@/components/ui/container";
import { Boxes, TrendingUp, Users } from "lucide-react";
import React from "react";

export default function DashboardOverviewPage() {
  const stats = [
    { title: "Total Items", value: "1,248", change: "+12%", icon: Boxes },
    { title: "Active Users", value: "342", change: "+4%", icon: Users },
    { title: "Performance", value: "98.2%", change: "+0.6%", icon: TrendingUp },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview and system metrics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Container key={stat.title} className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase">{stat.title}</p>
              <h2 className="text-2xl font-bold tracking-tight">{stat.value}</h2>
              <p className="text-xs text-primary font-medium">{stat.change} from last month</p>
            </div>
            <div className="p-3 bg-primary/10 text-primary rounded-xl">
              <stat.icon size={22} />
            </div>
          </Container>
        ))}
      </div>
    </div>
  );
}
