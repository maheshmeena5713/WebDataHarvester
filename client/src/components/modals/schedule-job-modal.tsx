import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertScrapingJobSchema } from "@shared/schema";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const formSchema = insertScrapingJobSchema.extend({
  scheduledFor: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface ScheduleJobModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ScheduleJobModal({ isOpen, onClose }: ScheduleJobModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: institutions } = useQuery({
    queryKey: ["/api/institutions"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      institutionId: 0,
      type: "full",
      status: "pending",
      scheduledFor: "",
    },
  });

  const createJobMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const jobData = {
        ...data,
        institutionId: parseInt(data.institutionId.toString()),
        scheduledFor: data.scheduledFor ? new Date(data.scheduledFor).toISOString() : undefined,
      };
      const response = await apiRequest("POST", "/api/scraping-jobs", jobData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scraping-jobs"] });
      toast({
        title: "Job Scheduled",
        description: "Scraping job has been scheduled successfully.",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to schedule job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createJobMutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  // Get current datetime for min attribute
  const getCurrentDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule Scraping Job</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="institution">Institution</Label>
            <Select
              value={form.watch("institutionId")?.toString() || ""}
              onValueChange={(value) => form.setValue("institutionId", parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an institution" />
              </SelectTrigger>
              <SelectContent>
                {institutions?.map((institution: any) => (
                  <SelectItem key={institution.id} value={institution.id.toString()}>
                    {institution.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.institutionId && (
              <p className="text-sm text-destructive">
                Please select an institution
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Scraping Type</Label>
            <Select
              value={form.watch("type")}
              onValueChange={(value) => form.setValue("type", value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="full">Full Scrape</SelectItem>
                <SelectItem value="incremental">Incremental Update</SelectItem>
                <SelectItem value="validation">Data Validation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="scheduledFor">Schedule For (optional)</Label>
            <Input
              id="scheduledFor"
              type="datetime-local"
              {...form.register("scheduledFor")}
              min={getCurrentDateTime()}
            />
            <p className="text-xs text-muted-foreground">
              Leave empty to start immediately
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="totalPages">Expected Total Pages (optional)</Label>
            <Input
              id="totalPages"
              type="number"
              {...form.register("totalPages", { valueAsNumber: true })}
              placeholder="100"
              min="1"
            />
            <p className="text-xs text-muted-foreground">
              Estimated number of pages to scrape
            </p>
          </div>

          <div className="flex space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createJobMutation.isPending || !form.watch("institutionId")}
              className="flex-1"
            >
              {createJobMutation.isPending ? "Scheduling..." : "Schedule Job"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
