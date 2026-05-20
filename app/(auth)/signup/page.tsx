"use client";
import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Bot,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  Flag,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Plus,
  Settings,
  Sparkles,
  Target,
  Users,
  Wand2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart as RLineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const pages = [
  { id: "login", label: "Login", icon: LogOut },
  { id: "dashboard", label: "Organisation dashboard", icon: LayoutDashboard },
  { id: "project", label: "Project setup wizard", icon: Building2 },
  { id: "plan", label: "M&E plan builder", icon: ClipboardList },
  { id: "matrix", label: "Indicator matrix", icon: Target },
  { id: "kpi", label: "KPI tracker", icon: BarChart3 },
  { id: "report", label: "Report generator", icon: FileText },
  { id: "actions", label: "Action tracker", icon: CalendarClock },
  { id: "assistant", label: "AI M&E assistant", icon: Bot },
  { id: "settings", label: "Settings and billing", icon: Settings },
];

const indicators = [
  {
    code: "HIV-01",
    objective: "Improve access to youth-friendly HIV testing services",
    indicator: "Number of adolescents and young people receiving HIV testing services",
    baseline: 1200,
    target: 4500,
    actual: 3820,
    unit: "clients",
    frequency: "Monthly",
    owner: "HIV Services Lead",
    status: "At risk",
  },
  {
    code: "SRH-02",
    objective: "Increase uptake of modern contraception among adolescent girls and young women",
    indicator: "Number of AGYW receiving modern contraceptive services",
    baseline: 900,
    target: 3200,
    actual: 3410,
    unit: "clients",
    frequency: "Monthly",
    owner: "SRH Coordinator",
    status: "On track",
  },
  {
    code: "MH-03",
    objective: "Strengthen mental health screening and referral",
    indicator: "Percentage of eligible clients screened for mental health needs",
    baseline: 15,
    target: 70,
    actual: 58,
    unit: "%",
    frequency: "Quarterly",
    owner: "Clinical Quality Officer",
    status: "At risk",
  },
  {
    code: "QOC-04",
    objective: "Improve quality of care at partner facilities",
    indicator: "Percentage of clients reporting satisfaction with services",
    baseline: 78,
    target: 90,
    actual: 94,
    unit: "%",
    frequency: "Quarterly",
    owner: "MERL Manager",
    status: "Exceeded",
  },
];

const quarterlyData = [
  { quarter: "Q1", target: 1800, actual: 1540 },
  { quarter: "Q2", target: 2600, actual: 2480 },
  { quarter: "Q3", target: 3400, actual: 3250 },
  { quarter: "Q4", target: 4500, actual: 3820 },
];

const actions = [
  {
    task: "Conduct refresher training for low-performing facilities",
    owner: "Clinical Quality Officer",
    due: "2026-06-15",
    status: "In progress",
    priority: "High",
  },
  {
    task: "Update indicator metadata sheets and reporting frequency",
    owner: "MERL Manager",
    due: "2026-05-30",
    status: "Pending",
    priority: "Medium",
  },
  {
    task: "Review Q2 data quality issues with district biostatistician",
    owner: "Data Analyst",
    due: "2026-06-05",
    status: "In progress",
    priority: "High",
  },
  {
    task: "Prepare donor quarterly learning brief",
    owner: "Programme Manager",
    due: "2026-06-25",
    status: "Not started",
    priority: "Medium",
  },
];

function cls(...items: Array<string | false | null | undefined>) {
  return items.filter(Boolean).join(" ");
}

function ProgressBar({ value }: { value: number }) {
  const safeValue = Math.max(0, Math.min(120, value));
  return (
    <div className="h-2 w-full rounded-full bg-slate-100">
      <div
        className={cls(
          "h-2 rounded-full transition-all",
          value >= 100 ? "bg-emerald-500" : value >= 80 ? "bg-violet-500" : "bg-amber-500"
        )}
        style={{ width: `${Math.min(safeValue, 100)}%` }}
      />
    </div>
  );
}

function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "green" | "amber" | "red" | "violet" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-rose-100 text-rose-700",
    violet: "bg-violet-100 text-violet-700",
  };
  return <span className={cls("rounded-full px-2.5 py-1 text-xs font-medium", tones[tone])}>{children}</span>;
}

function AppShell({ activePage, setActivePage, children }: { activePage: string; setActivePage: (page: string) => void; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside className="fixed left-0 top-0 hidden h-full w-72 border-r border-slate-200 bg-white p-5 lg:block">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-600 text-white shadow-sm">
            <Sparkles size={22} />
          </div>
          <div>
            <div className="text-lg font-bold">EvalPilot AI</div>
            <div className="text-xs text-slate-500">Virtual M&E department</div>
          </div>
        </div>
        <nav className="space-y-1">
          {pages.map((page) => {
            const Icon = page.icon;
            return (
              <button
                key={page.id}
                onClick={() => setActivePage(page.id)}
                className={cls(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition",
                  activePage === page.id
                    ? "bg-violet-50 font-semibold text-violet-700"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                <Icon size={18} />
                {page.label}
              </button>
            );
          })}
        </nav>
      </aside>
      <main className="lg:pl-72">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" className="lg:hidden"><Menu size={18} /></Button>
            <div>
              <h1 className="text-xl font-bold">{pages.find((p) => p.id === activePage)?.label}</h1>
              <p className="text-sm text-slate-500">Health Access and Youth Wellbeing Project</p>
            </div>
          </div>
          <div className="hidden items-center gap-3 sm:flex">
            <Badge tone="violet">Q2 2026</Badge>
            <Button className="bg-violet-600 hover:bg-violet-700"><Plus size={16} /> New item</Button>
          </div>
        </header>
        <section className="p-5 lg:p-8">{children}</section>
      </main>
    </div>
  );
}

function LoginPage({ setActivePage }: { setActivePage: (page: string) => void }) {
  return (
    <div className="mx-auto grid min-h-[78vh] max-w-6xl items-center gap-8 lg:grid-cols-2">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <Badge tone="violet">AI-powered M&E SaaS</Badge>
        <h2 className="mt-5 text-4xl font-bold tracking-tight text-slate-950 lg:text-5xl">
          Run a complete virtual M&E department from one platform.
        </h2>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          Create M&E plans, track indicators, analyse target versus actual performance, generate donor reports, and manage corrective actions with AI support.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {["Logframes", "KPI dashboards", "Donor reports"].map((item) => (
            <Card key={item} className="rounded-2xl border-slate-200 shadow-sm">
              <CardContent className="p-4 text-sm font-medium text-slate-700">{item}</CardContent>
            </Card>
          ))}
        </div>
      </motion.div>
      <Card className="rounded-3xl border-slate-200 shadow-xl">
        <CardContent className="p-8">
          <div className="mb-6">
            <h3 className="text-2xl font-bold">Sign in</h3>
            <p className="text-sm text-slate-500">Access your organisation workspace.</p>
          </div>
          <div className="space-y-4">
            <Input placeholder="Email address" defaultValue="merl.manager@healthngo.org" />
            <Input placeholder="Password" type="password" defaultValue="password" />
            <Button className="w-full bg-violet-600 hover:bg-violet-700" onClick={() => setActivePage("dashboard")}>Continue to dashboard</Button>
          </div>
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            Demo workspace: <span className="font-semibold">Community Health Access Initiative</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DashboardPage() {
  const totals = useMemo(() => {
    const target = indicators.reduce((sum, item) => sum + item.target, 0);
    const actual = indicators.reduce((sum, item) => sum + item.actual, 0);
    return { target, actual, progress: Math.round((actual / target) * 100) };
  }, []);

  const statusData = [
    { name: "On track", value: 1 },
    { name: "At risk", value: 2 },
    { name: "Exceeded", value: 1 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={Building2} label="Active organisations" value="1" note="Community Health Access Initiative" />
        <MetricCard icon={Flag} label="Active projects" value="4" note="1 flagship health project" />
        <MetricCard icon={Target} label="Overall progress" value={`${totals.progress}%`} note="Combined target achievement" />
        <MetricCard icon={Users} label="Facilities supported" value="28" note="Across 5 districts" />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="rounded-3xl border-slate-200 shadow-sm xl:col-span-2">
          <CardContent className="p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Target vs actual trend</h3>
                <p className="text-sm text-slate-500">Quarterly service delivery performance</p>
              </div>
              <Badge tone="amber">Needs management attention</Badge>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={quarterlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="quarter" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="target" name="Target" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="actual" name="Actual" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-3xl border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold">Indicator status</h3>
            <p className="mb-5 text-sm text-slate-500">Portfolio health overview</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={90} label>
                    {statusData.map((_, index) => <Cell key={index} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              <StatusRow label="On track" value="1 indicator" tone="green" />
              <StatusRow label="At risk" value="2 indicators" tone="amber" />
              <StatusRow label="Exceeded" value="1 indicator" tone="violet" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, note }: { icon: React.ComponentType<{ size?: number }>; label: string; value: string; note: string }) {
  return (
    <Card className="rounded-3xl border-slate-200 shadow-sm">
      <CardContent className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-50 text-violet-700"><Icon size={21} /></div>
          <Activity className="text-slate-300" size={18} />
        </div>
        <div className="text-sm text-slate-500">{label}</div>
        <div className="mt-1 text-3xl font-bold">{value}</div>
        <div className="mt-2 text-xs text-slate-500">{note}</div>
      </CardContent>
    </Card>
  );
}

function StatusRow({ label, value, tone }: { label: string; value: string; tone?: "slate" | "green" | "amber" | "red" | "violet" }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
      <span className="text-sm text-slate-600">{label}</span>
      <Badge tone={tone}>{value}</Badge>
    </div>
  );
}

function ProjectSetupPage() {
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card className="rounded-3xl border-slate-200 shadow-sm xl:col-span-2">
        <CardContent className="p-6">
          <h3 className="text-xl font-bold">Create organisation and project</h3>
          <p className="mt-1 text-sm text-slate-500">Set up the workspace, project profile, reporting period, donor, and implementation geography.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Input defaultValue="Community Health Access Initiative" placeholder="Organisation name" />
            <Input defaultValue="Health NGO" placeholder="Organisation type" />
            <Input defaultValue="Youth Health Access and Wellbeing Project" placeholder="Project title" />
            <Input defaultValue="Global Health Donor Fund" placeholder="Donor" />
            <Input defaultValue="January 2026" placeholder="Start date" />
            <Input defaultValue="December 2026" placeholder="End date" />
          </div>
          <Textarea className="mt-4 min-h-28" defaultValue="The project aims to improve access to youth-friendly HIV, SRH, and mental health services among adolescents and young people through facility strengthening, community mobilisation, digital follow-up, and routine performance monitoring." />
          <Button className="mt-5 bg-violet-600 hover:bg-violet-700"><CheckCircle2 size={16} /> Save project setup</Button>
        </CardContent>
      </Card>
      <Card className="rounded-3xl border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold">Setup progress</h3>
          <div className="mt-5 space-y-4">
            {["Organisation profile", "Project profile", "Objectives", "Indicators", "Targets", "Reporting template"].map((step, index) => (
              <div key={step} className="flex items-center gap-3">
                <div className={cls("grid h-8 w-8 place-items-center rounded-full text-xs font-bold", index < 4 ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-500")}>{index + 1}</div>
                <span className="text-sm font-medium text-slate-700">{step}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MEPlanPage() {
  return (
    <div className="space-y-6">
      <Card className="rounded-3xl border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-xl font-bold">AI-generated M&E plan</h3>
              <p className="text-sm text-slate-500">Generated from project objectives, indicators, data sources, reporting frequency, and accountability roles.</p>
            </div>
            <Button className="bg-violet-600 hover:bg-violet-700"><Wand2 size={16} /> Generate M&E plan</Button>
          </div>
        </CardContent>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        {[
          ["Results framework", "Outcome: Improved access to integrated youth-friendly HIV, SRH, and mental health services. Outputs include facility readiness, community mobilisation, digital follow-up, and strengthened data use."],
          ["Data collection approach", "Routine service data, client exit interviews, facility supervision checklists, action tracker updates, and quarterly programme review sessions."],
          ["Data quality assurance", "Monthly validation, indicator metadata checks, source document verification, duplicate review, and quarterly data quality review meetings."],
          ["Learning and adaptation", "Quarterly performance reviews will identify underperforming indicators, document lessons, and assign corrective actions with owners and due dates."],
        ].map(([title, text]) => (
          <Card key={title} className="rounded-3xl border-slate-200 shadow-sm">
            <CardContent className="p-6">
              <h4 className="font-bold">{title}</h4>
              <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function IndicatorMatrixPage() {
  return (
    <Card className="rounded-3xl border-slate-200 shadow-sm">
      <CardContent className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">Indicator matrix</h3>
            <p className="text-sm text-slate-500">Objectives, indicators, baselines, targets, data frequency, and responsible persons.</p>
          </div>
          <Button variant="outline"><Plus size={16} /> Add indicator</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-separate border-spacing-y-2 text-left text-sm">
            <thead className="text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">Objective</th>
                <th className="px-3 py-2">Indicator</th>
                <th className="px-3 py-2">Baseline</th>
                <th className="px-3 py-2">Target</th>
                <th className="px-3 py-2">Frequency</th>
                <th className="px-3 py-2">Owner</th>
              </tr>
            </thead>
            <tbody>
              {indicators.map((item) => (
                <tr key={item.code} className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
                  <td className="rounded-l-2xl px-3 py-4 font-semibold text-violet-700">{item.code}</td>
                  <td className="px-3 py-4 text-slate-600">{item.objective}</td>
                  <td className="px-3 py-4 font-medium">{item.indicator}</td>
                  <td className="px-3 py-4">{item.baseline}</td>
                  <td className="px-3 py-4">{item.target}</td>
                  <td className="px-3 py-4">{item.frequency}</td>
                  <td className="rounded-r-2xl px-3 py-4">{item.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function KPITrackerPage() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        {indicators.map((item) => {
          const progress = Math.round((item.actual / item.target) * 100);
          return (
            <Card key={item.code} className="rounded-3xl border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Badge tone={item.status === "Exceeded" ? "green" : item.status === "At risk" ? "amber" : "violet"}>{item.status}</Badge>
                    <h4 className="mt-3 font-bold">{item.indicator}</h4>
                  </div>
                  <div className="text-right text-2xl font-bold">{progress}%</div>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
                  <div className="rounded-2xl bg-slate-50 p-3"><div className="text-slate-500">Target</div><div className="font-bold">{item.target} {item.unit}</div></div>
                  <div className="rounded-2xl bg-slate-50 p-3"><div className="text-slate-500">Actual</div><div className="font-bold">{item.actual} {item.unit}</div></div>
                  <div className="rounded-2xl bg-slate-50 p-3"><div className="text-slate-500">Variance</div><div className="font-bold">{item.actual - item.target}</div></div>
                </div>
                <div className="mt-5"><ProgressBar value={progress} /></div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Card className="rounded-3xl border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold">Performance trajectory</h3>
          <div className="mt-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RLineChart data={quarterlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="quarter" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="target" name="Target" strokeWidth={3} />
                <Line type="monotone" dataKey="actual" name="Actual" strokeWidth={3} />
              </RLineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ReportGeneratorPage() {
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card className="rounded-3xl border-slate-200 shadow-sm xl:col-span-2">
        <CardContent className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">Quarterly donor report</h3>
              <p className="text-sm text-slate-500">AI narrative generated from approved KPI values and qualitative notes.</p>
            </div>
            <Button className="bg-violet-600 hover:bg-violet-700"><Sparkles size={16} /> Generate report</Button>
          </div>
          <div className="space-y-5 rounded-3xl bg-slate-50 p-6">
            <ReportSection title="Executive summary" text="During Q2 2026, the project continued to expand access to youth-friendly HIV, SRH, and mental health services. Performance was strongest for contraceptive service uptake and client satisfaction, while HIV testing and mental health screening require targeted management attention." />
            <ReportSection title="Key achievements" text="Modern contraceptive service uptake exceeded the quarterly target, and client satisfaction remained above the planned benchmark. These achievements suggest that facility-level quality improvement and client-centred service delivery approaches are contributing positively to programme performance." />
            <ReportSection title="Areas requiring attention" text="HIV testing services and mental health screening are below target. Additional review is required to determine whether this reflects demand generation gaps, service readiness constraints, documentation issues, or referral pathway weaknesses." />
            <ReportSection title="Recommended management actions" text="Prioritise refresher training, strengthen community mobilisation in low-performing locations, conduct data quality checks for underperforming indicators, and review action completion during the next quarterly performance meeting." />
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-3xl border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold">Report settings</h3>
          <div className="mt-5 space-y-4">
            <Input defaultValue="Quarterly Performance Report" />
            <Input defaultValue="Q2 2026" />
            <Input defaultValue="Global Health Donor Fund" />
            <Textarea defaultValue="Include KPI results, variance interpretation, risks, recommendations, and management response." />
            <Button variant="outline" className="w-full"><FileText size={16} /> Export PDF</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ReportSection({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <h4 className="font-bold">{title}</h4>
      <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}

function ActionTrackerPage() {
  return (
    <Card className="rounded-3xl border-slate-200 shadow-sm">
      <CardContent className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">Action tracker</h3>
            <p className="text-sm text-slate-500">Assign follow-up actions, owners, priorities, status, and due dates.</p>
          </div>
          <Button className="bg-violet-600 hover:bg-violet-700"><Plus size={16} /> Add action</Button>
        </div>
        <div className="space-y-3">
          {actions.map((action) => (
            <div key={action.task} className="grid gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100 md:grid-cols-[1.5fr_1fr_0.8fr_0.8fr] md:items-center">
              <div>
                <div className="font-semibold">{action.task}</div>
                <div className="mt-1 text-sm text-slate-500">Owner: {action.owner}</div>
              </div>
              <div className="text-sm text-slate-600">Due: <span className="font-medium">{action.due}</span></div>
              <Badge tone={action.priority === "High" ? "red" : "amber"}>{action.priority}</Badge>
              <Badge tone={action.status === "In progress" ? "violet" : "slate"}>{action.status}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function AssistantPage() {
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card className="rounded-3xl border-slate-200 shadow-sm xl:col-span-2">
        <CardContent className="p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-600 text-white"><Bot size={23} /></div>
            <div>
              <h3 className="text-xl font-bold">AI M&E assistant</h3>
              <p className="text-sm text-slate-500">Ask for indicator review, KPI interpretation, report drafting, or action recommendations.</p>
            </div>
          </div>
          <div className="space-y-4 rounded-3xl bg-slate-50 p-5">
            <ChatBubble role="assistant" text="I reviewed the current KPI tracker. Two indicators are below target: HIV testing uptake and mental health screening. Would you like a donor-ready variance interpretation?" />
            <ChatBubble role="user" text="Generate recommendations for the underperforming indicators." />
            <ChatBubble role="assistant" text="Recommended actions: conduct targeted demand generation, verify service documentation, review facility readiness, and assign follow-up actions to responsible leads before the next quarterly review." />
          </div>
          <div className="mt-5 flex gap-3">
            <Input placeholder="Ask the AI M&E assistant..." />
            <Button className="bg-violet-600 hover:bg-violet-700">Send</Button>
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-3xl border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold">Suggested prompts</h3>
          <div className="mt-4 space-y-3">
            {["Identify non-SMART indicators", "Draft Q2 executive summary", "Interpret target versus actual variance", "Generate management response", "Prepare slide key messages"].map((prompt) => (
              <button key={prompt} className="w-full rounded-2xl bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700">{prompt}</button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ChatBubble({ role, text }: { role: "assistant" | "user"; text: string }) {
  return (
    <div className={cls("max-w-[85%] rounded-3xl p-4 text-sm leading-6", role === "assistant" ? "bg-white text-slate-700 shadow-sm" : "ml-auto bg-violet-600 text-white")}>{text}</div>
  );
}

function SettingsBillingPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="rounded-3xl border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <h3 className="text-xl font-bold">Workspace settings</h3>
          <div className="mt-5 space-y-4">
            <Input defaultValue="Community Health Access Initiative" />
            <Input defaultValue="Uganda" />
            <Input defaultValue="Africa/Kampala" />
            <Input defaultValue="English" />
            <Button className="bg-violet-600 hover:bg-violet-700">Save settings</Button>
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-3xl border-slate-200 shadow-sm">
        <CardContent className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-xl font-bold">Billing plan</h3>
            <CreditCard className="text-violet-600" />
          </div>
          <div className="rounded-3xl bg-violet-50 p-5">
            <Badge tone="violet">Growth plan</Badge>
            <div className="mt-3 text-3xl font-bold">$249/month</div>
            <p className="mt-2 text-sm text-slate-600">Includes 5 projects, 20 users, AI report generation, KPI dashboards, and action tracking.</p>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Button variant="outline">Change plan</Button>
            <Button className="bg-violet-600 hover:bg-violet-700">Manage billing</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Prototype() {
  const [activePage, setActivePage] = useState("login");
  const renderPage = () => {
    switch (activePage) {
      case "login": return <LoginPage setActivePage={setActivePage} />;
      case "dashboard": return <DashboardPage />;
      case "project": return <ProjectSetupPage />;
      case "plan": return <MEPlanPage />;
      case "matrix": return <IndicatorMatrixPage />;
      case "kpi": return <KPITrackerPage />;
      case "report": return <ReportGeneratorPage />;
      case "actions": return <ActionTrackerPage />;
      case "assistant": return <AssistantPage />;
      case "settings": return <SettingsBillingPage />;
      default: return <DashboardPage />;
    }
  };

  return <AppShell activePage={activePage} setActivePage={setActivePage}>{renderPage()}</AppShell>;
}
