import Link from "next/link";
import { CheckCircle, Download, Home } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export default function ExportSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md text-center">
        <CardContent className="pt-12 pb-8 space-y-6">
          <div className="mx-auto h-20 w-20 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Export Successful!</h1>
            <p className="text-muted-foreground">
              Your summary report has been generated and downloaded.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-4">
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" /> Download Again
            </Button>
            <Link href="/dashboard">
              <Button className="w-full gap-2">
                <Home className="h-4 w-4" /> Return to Dashboard
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
