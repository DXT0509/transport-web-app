import { Notice } from "../../../components/feedback/Notice";

export type AssignmentNoticeState = {
  status: "assigned" | "unavailable" | "reassigned" | "stale";
  message?: string;
};

type AssignmentNoticeProps = {
  state: AssignmentNoticeState;
};

const copyByStatus: Record<AssignmentNoticeState["status"], { title: string; tone: "success" | "warning" | "info" }> = {
  assigned: { title: "Driver assigned", tone: "success" },
  stale: { title: "Assignment needs refresh", tone: "warning" },
  unavailable: { title: "Driver unavailable", tone: "warning" },
  reassigned: { title: "Driver reassigned", tone: "info" }
};

export function AssignmentNotice({ state }: AssignmentNoticeProps) {
  const copy = copyByStatus[state.status];

  return <Notice title={copy.title} message={state.message} tone={copy.tone} />;
}
