"use client";

import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { DEMO_AS_OF } from "@/lib/config";

type WorkerControlsProps = {
  workerIds: string[];
  workerId: string;
  demo: boolean;
};

export function WorkerControls({
  workerIds,
  workerId,
  demo,
}: WorkerControlsProps) {
  const router = useRouter();

  function navigate(nextWorkerId: string, nextDemo: boolean) {
    router.push(`/?worker=${nextWorkerId}&demo=${nextDemo ? "1" : "0"}`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dashboard controls</CardTitle>
        <CardDescription>
          {demo
            ? `Viewing data as of ${DEMO_AS_OF} (demo mode)`
            : "Viewing data as of today"}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-8">
        <div className="flex flex-col gap-2">
          <Label htmlFor="worker-select">Worker</Label>
          <Select
            value={workerId}
            onValueChange={(value) => {
              if (value) {
                navigate(value, demo);
              }
            }}
          >
            <SelectTrigger id="worker-select" className="w-[140px]">
              <SelectValue placeholder="Select worker" />
            </SelectTrigger>
            <SelectContent>
              {workerIds.map((id) => (
                <SelectItem key={id} value={id}>
                  {id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-3">
          <Switch
            id="demo-toggle"
            checked={demo}
            onCheckedChange={(checked) => navigate(workerId, checked)}
          />
          <Label htmlFor="demo-toggle" className="cursor-pointer">
            Demo date ({DEMO_AS_OF})
          </Label>
        </div>
      </CardContent>
    </Card>
  );
}
