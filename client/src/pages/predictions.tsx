import { useState } from "react";
import { useDatasets } from "@/hooks/use-datasets";
import { usePredictions, useRunPrediction } from "@/hooks/use-predictions";
import { PageTransition } from "@/components/ui/page-transition";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Play, Loader2, BrainCircuit, Target, CheckCircle2, AlertTriangle } from "lucide-react";

export default function Predictions() {
  const { data: datasets, isLoading: isLoadingDatasets } = useDatasets();
  const { data: predictions, isLoading: isLoadingPredictions } = usePredictions();
  const runPrediction = useRunPrediction();
  const [selectedDataset, setSelectedDataset] = useState<string>("");

  const handleRun = () => {
    if (!selectedDataset) return;
    runPrediction.mutate({ datasetId: Number(selectedDataset) });
  };

  const MetricItem = ({ label, value, colorClass }: { label: string, value: string, colorClass: string }) => (
    <div className="flex flex-col bg-muted/30 p-3 rounded-xl border border-border/50">
      <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">{label}</span>
      <span className={`text-xl font-bold ${colorClass}`}>{value}</span>
    </div>
  );

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Model Predictions</h1>
          <p className="text-muted-foreground mt-2 text-lg">Execute the ensemble model using SMOTE balanced data.</p>
        </div>

        <Card className="bg-gradient-to-br from-primary/10 via-background to-background border-primary/20 shadow-lg shadow-primary/5">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row gap-6 items-end">
              <div className="space-y-3 flex-1 w-full">
                <Label className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <DatabaseIcon className="w-4 h-4 text-primary"/> Select Target Dataset
                </Label>
                <Select value={selectedDataset} onValueChange={setSelectedDataset} disabled={isLoadingDatasets}>
                  <SelectTrigger className="bg-card h-12 shadow-sm border-primary/20 focus:ring-primary/30 text-base">
                    <SelectValue placeholder={isLoadingDatasets ? "Loading datasets..." : "Choose a dataset to analyze"} />
                  </SelectTrigger>
                  <SelectContent>
                    {datasets?.map(d => (
                      <SelectItem key={d.id} value={d.id.toString()} className="py-3">
                        <span className="font-medium">{d.name}</span>
                        <span className="text-muted-foreground text-xs ml-2">
                          (Uploaded: {new Date(d.createdAt!).toLocaleDateString()})
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={handleRun} 
                disabled={!selectedDataset || runPrediction.isPending}
                className="w-full md:w-auto h-12 px-8 shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all text-base font-semibold gap-2"
              >
                {runPrediction.isPending ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                ) : (
                  <><Play className="w-5 h-5" /> Run Ensemble Model</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div>
          <div className="flex items-center gap-2 mb-6">
            <BrainCircuit className="w-6 h-6 text-muted-foreground" />
            <h2 className="text-2xl font-bold tracking-tight">Prediction History</h2>
          </div>
          
          {isLoadingPredictions ? (
            <div className="flex justify-center items-center py-24 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : predictions?.length === 0 ? (
            <Card className="border-dashed border-2 bg-transparent">
              <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <Target className="w-12 h-12 opacity-20 mb-4" />
                <p className="text-lg font-medium text-foreground">No predictions run yet</p>
                <p>Select a dataset and run the model to view results here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {predictions?.map(p => (
                <Card key={p.id} className="group hover:border-primary/50 hover:shadow-xl transition-all duration-300 glass-card">
                  <CardHeader className="pb-3 border-b border-border/50">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg text-foreground flex items-center gap-2">
                          Run #{p.id}
                        </CardTitle>
                        <CardDescription className="mt-1">Dataset ID: {p.datasetId}</CardDescription>
                      </div>
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 font-semibold">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Success
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-4 mb-4">
                      <div className="flex justify-between items-center text-sm px-1">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <AlertTriangle className="w-4 h-4 text-amber-500"/>
                          Fraud: <span className="font-semibold text-foreground">{p.fraudCases}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500"/>
                          Valid: <span className="font-semibold text-foreground">{p.validCases}</span>
                        </div>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg border border-border/50">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
                          <BrainCircuit className="w-3 h-3" /> Why Fraud? (Model Reasoning)
                        </p>
                        <p className="text-xs text-foreground leading-relaxed italic">
                          "{p.fraudReasoning}"
                        </p>
                      </div>
                      <div className="text-xs text-muted-foreground text-center">
                        Total Transactions Analyzed: <span className="font-bold text-foreground">{(p as any).totalTransactions}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <MetricItem label="Accuracy" value={p.accuracy} colorClass="text-primary" />
                      <MetricItem label="Precision" value={p.precision} colorClass="text-chart-2" />
                      <MetricItem label="Recall" value={p.recall} colorClass="text-chart-3" />
                      <MetricItem label="F1 Score" value={p.f1Score} colorClass="text-chart-4" />
                    </div>
                    <div className="mt-4 text-[10px] text-muted-foreground text-right uppercase tracking-wider">
                      {new Date(p.createdAt!).toLocaleString()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

function DatabaseIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5V19A9 3 0 0 0 21 19V5" />
      <path d="M3 12A9 3 0 0 0 21 12" />
    </svg>
  )
}
