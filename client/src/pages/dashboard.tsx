import { useDatasets } from "@/hooks/use-datasets";
import { usePredictions } from "@/hooks/use-predictions";
import { PageTransition } from "@/components/ui/page-transition";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, Database, ShieldCheck, Target } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { data: datasets, isLoading: loadingDatasets } = useDatasets();
  const { data: predictions, isLoading: loadingPredictions } = usePredictions();

  const totalDatasets = datasets?.length || 0;
  const totalPredictions = predictions?.length || 0;

  const validPredictions = predictions?.filter(p => parseFloat(p.accuracy) > 0) || [];
  
  const avgAccuracy = validPredictions.length 
    ? (validPredictions.reduce((acc, p) => acc + parseFloat(p.accuracy.replace(/[^0-9.]/g, '')), 0) / validPredictions.length).toFixed(2)
    : "0.00";

  const bestF1 = validPredictions.length
    ? Math.max(...validPredictions.map(p => parseFloat(p.f1Score.replace(/[^0-9.]/g, '')))).toFixed(2)
    : "0.00";

  const chartData = predictions?.slice(-10).map((p, i) => ({
    name: `Run ${i + 1}`,
    accuracy: parseFloat(p.accuracy.replace(/[^0-9.]/g, '')) || 0,
    f1Score: parseFloat(p.f1Score.replace(/[^0-9.]/g, '')) || 0,
  })) || [];

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-2 text-lg">Overview of SMOTE & Stratified Validation performance metrics.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Datasets"
            value={loadingDatasets ? "-" : totalDatasets}
            icon={Database}
            description="Available for analysis"
          />
          <StatCard
            title="Models Executed"
            value={loadingPredictions ? "-" : totalPredictions}
            icon={Activity}
            description="Total pipeline runs"
          />
          <StatCard
            title="Avg. Accuracy"
            value={`${avgAccuracy}%`}
            icon={Target}
            trend="up"
            description="Across all runs"
          />
          <StatCard
            title="Peak F1 Score"
            value={`${bestF1}%`}
            icon={ShieldCheck}
            trend="up"
            description="Highest recorded precision-recall balance"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 shadow-md border-border/50 glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Model Performance Trends</CardTitle>
              <CardDescription>Accuracy and F1 Score across the last 10 prediction runs</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px] mt-4">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorF1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} domain={['auto', 'auto']} dx={-10} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                      itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
                    />
                    <Area type="monotone" name="Accuracy (%)" dataKey="accuracy" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorAccuracy)" />
                    <Area type="monotone" name="F1 Score (%)" dataKey="f1Score" stroke="hsl(var(--chart-2))" strokeWidth={3} fillOpacity={1} fill="url(#colorF1)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-muted-foreground flex-col gap-2">
                  <Activity className="w-12 h-12 opacity-20" />
                  <p>No prediction data available yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-md border-border/50 glass-card">
            <CardHeader>
              <CardTitle className="text-xl">Ensemble Strategy</CardTitle>
              <CardDescription>Current model configuration</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-foreground">SMOTE Ratio</span>
                    <span className="text-muted-foreground">Auto-balanced</span>
                  </div>
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full w-[100%]" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-foreground">Stratified Folds</span>
                    <span className="text-muted-foreground">K=10</span>
                  </div>
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-chart-2 rounded-full w-[100%]" />
                  </div>
                </div>

                <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
                  <h4 className="font-semibold text-primary mb-1">Methodology</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Utilizes Synthetic Minority Over-sampling Technique (SMOTE) combined with ensemble learning to effectively detect fraudulent transactions in highly imbalanced datasets.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
