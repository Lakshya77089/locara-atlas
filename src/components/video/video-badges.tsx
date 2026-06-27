import { CheckCircle2, Clock, Eye, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Video } from "@/lib/types";

export function QaBadge({ status }: { status: Video["qa_status"] }) {
  if (status === "Verified")
    return (
      <Badge variant="success">
        <CheckCircle2 className="h-3 w-3" /> Verified
      </Badge>
    );
  if (status === "Rejected")
    return (
      <Badge variant="error">
        <ShieldAlert className="h-3 w-3" /> Rejected
      </Badge>
    );
  return (
    <Badge variant="warning">
      <Clock className="h-3 w-3" /> Pending
    </Badge>
  );
}

export function PiiBadge({ status }: { status: Video["pii_check_status"] }) {
  if (status === "No PII")
    return (
      <Badge variant="info">
        <Eye className="h-3 w-3" /> No PII
      </Badge>
    );
  return (
    <Badge variant="warning">
      <ShieldAlert className="h-3 w-3" /> Blurred Req.
    </Badge>
  );
}
