import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmailGenerator } from "./email-generator";
import type { EmailPurpose } from "@/types";

export function DraftEmailDialog(props: {
  supplierId: string;
  rfqId?: string;
  purchaseOrderId?: string;
  defaultPurpose?: EmailPurpose;
  size?: "sm" | "default";
}) {
  const { size = "sm", ...rest } = props;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size={size}>
          <Mail className="mr-1.5 h-3.5 w-3.5" />
          Draft with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Draft an email</DialogTitle>
        </DialogHeader>
        <EmailGenerator {...rest} />
      </DialogContent>
    </Dialog>
  );
}
