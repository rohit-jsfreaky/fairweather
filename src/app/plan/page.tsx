import type { Metadata } from "next";
import { Planner } from "@/components/Planner";

export const metadata: Metadata = { title: "Compare dates · Fairweather" };

export default function PlanPage() {
  return <Planner />;
}
