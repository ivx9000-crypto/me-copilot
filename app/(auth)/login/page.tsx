"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Badge from "@/components/badge";

export default function LoginPage() {
  const router = useRouter();

  return (
    <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-6 lg:grid-cols-2">
      <div>
        <Badge tone="violet">AI-powered M&E SaaS</Badge>

        <h2 className="mt-5 text-4xl font-bold tracking-tight text-slate-950 lg:text-5xl">
          Run a complete virtual M&E department from one platform.
        </h2>

        <p className="mt-5 text-lg leading-8 text-slate-600">
          Create M&E plans, track indicators, analyse target versus actual
          performance, generate donor reports, and manage corrective actions
          with AI support.
        </p>
      </div>

      <Card className="rounded-3xl border-slate-200 shadow-xl">
        <CardContent className="p-8">
          <div className="mb-6">
            <h3 className="text-2xl font-bold">Sign in</h3>

            <p className="text-sm text-slate-500">
              Access your organisation workspace.
            </p>
          </div>

          <div className="space-y-4">
            <Input
              placeholder="Email address"
              defaultValue="merl.manager@healthngo.org"
            />

            <Input
              placeholder="Password"
              type="password"
              defaultValue="password"
            />

            <Button
              className="w-full bg-violet-600 hover:bg-violet-700"
              onClick={() => router.push("/dashboard")}
            >
              Continue to dashboard
            </Button>
          </div>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            Demo workspace:
            <span className="ml-1 font-semibold">
              Community Health Access Initiative
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
