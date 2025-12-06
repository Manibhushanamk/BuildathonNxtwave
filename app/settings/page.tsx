"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Checkbox } from "@/components/ui/Checkbox";

export default function SettingsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b h-16 flex items-center px-6 bg-background sticky top-0 z-10">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="font-bold text-lg ml-4">Settings</div>
      </header>

      <main className="flex-1 container max-w-2xl py-8 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>API Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="api-key">Gemini API Key</Label>
              <Input id="api-key" type="password" placeholder="sk-..." />
              <p className="text-sm text-muted-foreground">
                Your key is stored locally in your browser.
              </p>
            </div>
            <Button>Save Key</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Privacy Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox id="auto-delete" defaultChecked />
              <Label htmlFor="auto-delete">
                Auto-delete documents after analysis
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="analytics" />
              <Label htmlFor="analytics">Allow anonymous usage analytics</Label>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
