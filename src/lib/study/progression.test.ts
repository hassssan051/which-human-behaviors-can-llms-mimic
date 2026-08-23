import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { finalWorkflowProgression, normalizeParticipantStage } from "./progression";

describe("post-workflow progression", () => {
  it("advances workflow three directly to familiarity and normalizes legacy survey-stage resumes", () => {
    expect(finalWorkflowProgression()).toEqual({ stage: "familiarity", href: "/study/familiarity" });
    expect(normalizeParticipantStage("survey")).toBe("familiarity");
  });

  it("does not retain an in-app survey transition or endpoint", () => {
    for (const source of [
      "src/lib/study/workflow-execution.ts",
      "src/app/api/participant/enter/route.ts",
      "src/app/study/page.tsx",
    ]) {
      expect(readFileSync(source, "utf8")).not.toContain("/study/survey");
    }
    expect(existsSync("src/app/api/participant/survey/route.ts")).toBe(false);
    expect(existsSync("src/lib/study/survey.ts")).toBe(false);
    expect(existsSync("src/app/study/survey/page.tsx")).toBe(false);
    expect(readFileSync("next.config.ts", "utf8")).toContain('source: "/study/survey", destination: "/study"');
  });

  it("keeps familiarity as the only post-workflow questionnaire and completes after submission", () => {
    const familiarityRoute = readFileSync("src/app/api/participant/familiarity/route.ts", "utf8");
    expect(familiarityRoute).toContain('currentStage: "complete"');
    expect(familiarityRoute).toContain('next: "/study/completion"');
    const applicationSurveySources = [
      "src/db/schema.ts",
      "src/app/api/participant/enter/route.ts",
      "src/lib/study/workflow-execution.ts",
      "src/components/study/PostWorkflowQuestionnaires.tsx",
    ].map((source) => readFileSync(source, "utf8")).join("\n").toLowerCase();
    expect(applicationSurveySources).not.toContain("gendermag");
    expect(applicationSurveySources).not.toContain("facet_scores");
    expect(applicationSurveySources).not.toContain("survey_responses");
  });

  it("removes survey-only persistence and cohort requirements in the forward migration", () => {
    const migration = readFileSync("supabase/migrations/0006_remove_in_app_gendermag_survey.sql", "utf8");
    for (const statement of [
      "drop table if exists public.cohort_classifications",
      "drop table if exists public.facet_scores",
      "drop table if exists public.survey_responses",
      "alter table public.cohorts drop column if exists survey_mode",
    ]) expect(migration).toContain(statement);
  });
});
