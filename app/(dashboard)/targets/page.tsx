import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function TargetsPage() {
  const supabase = await createSupabaseServerClient();

  const { data: targets, error } = await supabase
    .from("targets")
    .select(`
      *,
      indicators (
        code,
        name,
        unit
      ),
      projects (
        name
      ),
      organisations (
        name
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Targets</h2>
          <p className="mt-2 text-slate-500">
            Set target values for each indicator by reporting period.
          </p>
        </div>

        <Link
          href="/targets/new"
          className="rounded-lg bg-violet-600 px-4 py-2 text-white hover:bg-violet-700"
        >
          New target
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Period</th>
              <th className="px-4 py-3">Indicator</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Unit</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {targets?.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  No targets found. Create your first target.
                </td>
              </tr>
            )}

            {targets?.map((target) => (
              <tr key={target.id}>
                <td className="px-4 py-3 font-semibold text-violet-700">
                  {target.period}
                </td>

                <td className="px-4 py-3">
                  <span className="font-medium">
                    {target.indicators?.code}
                  </span>
                  <br />
                  <span className="text-slate-500">
                    {target.indicators?.name}
                  </span>
                </td>

                <td className="px-4 py-3 text-slate-600">
                  {target.projects?.name || "-"}
                </td>

                <td className="px-4 py-3 font-semibold">
                  {target.target_value}
                </td>

                <td className="px-4 py-3 text-slate-600">
                  {target.indicators?.unit || "-"}
                </td>

                <td className="px-4 py-3 text-slate-600">
                  {target.notes || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}