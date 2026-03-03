import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export function StatCard({ title, value, icon: Icon, description, trend, className }: StatCardProps) {
  return (
    <Card className={cn("relative overflow-hidden group hover:shadow-xl transition-all duration-500 hover:-translate-y-1 border-border/50 bg-card/60 backdrop-blur-xl", className)}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="absolute -top-6 -right-6 p-4 opacity-5 group-hover:opacity-10 transition-all group-hover:scale-110 duration-500 transform rotate-12">
        <Icon className="w-32 h-32" />
      </div>
      <CardContent className="p-6 relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold tracking-medium text-muted-foreground uppercase">{title}</h3>
            <div className="text-4xl font-bold tracking-tight text-foreground">{value}</div>
          </div>
          <div className="p-3 bg-primary/10 rounded-xl text-primary shadow-inner shadow-primary/20">
            <Icon className="w-6 h-6" />
          </div>
        </div>
        {description && (
          <div className="text-sm font-medium text-muted-foreground flex items-center mt-4">
            {trend === 'up' && <span className="text-emerald-500 mr-1 flex items-center">↑</span>}
            {trend === 'down' && <span className="text-destructive mr-1 flex items-center">↓</span>}
            {description}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
