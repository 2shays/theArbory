'use client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Landmark } from "lucide-react";

export function BedrockDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Landmark className="mr-2 h-4 w-4" />
          The Bedrock
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>The Bedrock: Legal & Data Usage</DialogTitle>
          <DialogDescription>
            Understanding the data sources and limitations of this tool.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 text-sm text-muted-foreground">
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Data Source</h3>
            <p>This tool retrieves publicly available information from Reddit via its RSS feeds and potentially other public web sources. All data is sourced from user-generated content that is accessible to the public.</p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Fair Use & Purpose</h3>
            <p>The information is used for the purpose of analysis, research, and commentary, which is believed to fall under the doctrine of Fair Use. The goal is to identify high-level trends and topics of discussion, not to reproduce content verbatim for commercial purposes.</p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Data Privacy</h3>
            <p>To protect privacy, this tool does not store usernames or any personally identifiable information associated with posts or comments. The analysis is performed on anonymized text content.</p>
          </div>
           <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Disclaimer</h3>
            <p>The insights generated are based on algorithms and AI models analyzing public data, and are not guaranteed to be accurate or complete. This tool is for informational purposes only and should not be used as the sole basis for business decisions.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
