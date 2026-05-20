import { createTarget } from "@/lib/target-actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function NewTargetPage() {
  const supabase = await createSupabaseServerClient();

  const { data: indicators, error } = await supabase
    .from("indicators")
    .select(`
      id,
      code,
      name,
      unit,
      organisation_id,
      project_id,
      projects (
        name
      )
    `)
    .order("code");

  if (error) {
    throw new Error(error.message);
  }

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-bold">Create Target</h2>

      <p className="mt-2 text-slate-500">
        Add a reporting-period target for an indicator.
      </p>

      <form action={createTarget} className="mt-6 space-y-4">
        <div>
          <label className="text-sm font-medium">Indicator</label>

          <select
            name="indicator_id"
            required
            className="mt-1 w-full rounded-lg border px-3 py-2"
          >
            <option value="">Select indicator</option>

            {indicators?.map((indicator) => (
              <option key={indicator.id} value={indicator.id}>
                {indicator.code} — {indicator.name}
              </option>
            ))}
          </select>
        </div>

        <input
          type="hidden"
          name="organisation_id"
          value={indicators?.[0]?.organisation_id || ""}
        />

        <input
          type="hidden"
          name="project_id"
          value={indicators?.[0]?.project_id || ""}
        />

        <div>
          <label className="text-sm font-medium">Reporting period</label>

          <input
            name="period"
            required
            className="mt-1 w-full rounded-lg border px-3 py-2"
            placeholder="Q1 2026, Q2 2026, Jan 2026"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Target value</label>

          <input
            name="target_value"
            type="number"
            step="any"
            required
            className="mt-1 w-full rounded-lg border px-3 py-2"
            placeholder="4500"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Notes</label>

          <textarea
            name="notes"
            rows={4}
            className="mt-1 w-full rounded-lg border px-3 py-2"
            placeholder="Optional notes on target assumptions..."
          />
        </div>

        <button className="rounded-lg bg-violet-600 px-4 py-2 text-white hover:bg-violet-700">
          Save target
        </button>
      </form>
    </div>
  );
}