import { useState } from "react";
import { useDatasets, useCreateDataset } from "@/hooks/use-datasets";
import { PageTransition } from "@/components/ui/page-transition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { UploadCloud, FileSpreadsheet, Loader2 } from "lucide-react";

export default function Datasets() {
  const { data: datasets, isLoading } = useDatasets();
  const createDataset = useCreateDataset();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createDataset.mutate({ name, status: 'uploaded' }, {
      onSuccess: () => {
        setOpen(false);
        setName("");
      }
    });
  };

  return (
    <PageTransition>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Datasets</h1>
            <p className="text-muted-foreground mt-2 text-lg">Manage and mock upload datasets for fraud detection.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
                <UploadCloud className="mr-2 h-5 w-5" />
                Upload Dataset
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <form onSubmit={handleUpload}>
                <DialogHeader>
                  <DialogTitle>Upload Dataset</DialogTitle>
                  <DialogDescription>
                    Provide a name for your mocked dataset to initiate the processing pipeline.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-6">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Dataset Name</Label>
                    <Input
                      id="name"
                      placeholder="e.g. creditcard_transactions_2024.csv"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoFocus
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createDataset.isPending || !name.trim()}>
                    {createDataset.isPending ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...</>
                    ) : "Upload File"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="shadow-md border-border/50 overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[80px] text-center">ID</TableHead>
                  <TableHead>Dataset Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Upload Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                      Loading datasets...
                    </TableCell>
                  </TableRow>
                ) : datasets?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-48 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center">
                        <FileSpreadsheet className="h-10 w-10 opacity-20 mb-2" />
                        <p>No datasets available.</p>
                        <p className="text-sm">Upload a dataset to get started.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  datasets?.map((dataset) => (
                    <TableRow key={dataset.id} className="hover:bg-muted/20 transition-colors">
                      <TableCell className="font-medium text-center text-muted-foreground">#{dataset.id}</TableCell>
                      <TableCell className="font-semibold text-foreground flex items-center gap-2">
                        <FileSpreadsheet className="h-4 w-4 text-primary" />
                        {dataset.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant={dataset.status === 'completed' ? 'default' : 'secondary'} className={dataset.status === 'completed' ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 shadow-none border-0' : ''}>
                          {dataset.status.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {new Date(dataset.createdAt!).toLocaleDateString(undefined, {
                          year: 'numeric', month: 'short', day: 'numeric'
                        })}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
