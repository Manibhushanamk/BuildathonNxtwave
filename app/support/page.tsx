import Link from "next/link";
import { ChevronLeft, Mail, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export default function SupportPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b h-16 flex items-center px-6 bg-background sticky top-0 z-10">
        <Link href="/">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="font-bold text-lg ml-4">Help & Support</div>
      </header>

      <main className="flex-1 container max-w-3xl py-12 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">How can we help you?</h1>
          <p className="text-muted-foreground">
            Browse our FAQ or contact our support team.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                FAQ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium">Is my data safe?</h4>
                <p className="text-sm text-muted-foreground">
                  Yes, we use local redaction and end-to-end encryption.
                </p>
              </div>
              <div>
                <h4 className="font-medium">
                  What file formats are supported?
                </h4>
                <p className="text-sm text-muted-foreground">
                  Currently we support PDF documents up to 10MB.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-primary" />
                Contact Us
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Need specific help? Reach out to our engineering team.
              </p>
              <Button className="w-full">Email Support</Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
