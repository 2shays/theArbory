'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useSubreddits } from '@/hooks/use-subreddits';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, ArrowLeft } from 'lucide-react';

export default function ManageSubredditsPage() {
  const { subreddits, addSubreddit, removeSubreddit, isLoaded } = useSubreddits();
  const [newSubreddit, setNewSubreddit] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubreddit) {
      addSubreddit(newSubreddit);
      setNewSubreddit('');
    }
  };
  
  if (!isLoaded) {
    return null; // Or a loading spinner
  }

  return (
    <main className="container mx-auto max-w-2xl p-4 md:p-8">
        <div className="mb-8 flex flex-col sm:flex-row gap-2">
            <Link href="/" passHref>
                <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard</Button>
            </Link>
            <DisclaimerDialog />
        </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage Subreddits</CardTitle>
          <CardDescription>Add or remove subreddits to include in your feed.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex gap-2 mb-6">
            <Input
              value={newSubreddit}
              onChange={(e) => setNewSubreddit(e.target.value)}
              placeholder="e.g., technology"
            />
            <Button type="submit">Add</Button>
          </form>

          <h3 className="text-lg font-medium mb-4">Active Subreddits</h3>
          {subreddits.length > 0 ? (
            <ul className="space-y-2">
              {subreddits.map((sub) => (
                <li key={sub} className="flex items-center justify-between p-2 rounded-md border bg-card-foreground/5">
                  <span>r/{sub}</span>
                  <Button variant="ghost" size="icon" onClick={() => removeSubreddit(sub)}>
                    <X className="h-4 w-4" />
                    <span className="sr-only">Remove r/{sub}</span>
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-muted-foreground py-4">No subreddits added yet.</p>
          )}
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Other News Sources</CardTitle>
          <CardDescription>These RSS feeds are also included in the analysis and are hardcoded.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="flex items-center p-2 rounded-md border bg-card-foreground/5"><span>UNEP News & Stories</span></li>
            <li className="flex items-center p-2 rounded-md border bg-card-foreground/5"><span>Grist</span></li>
            <li className="flex items-center p-2 rounded-md border bg-card-foreground/5"><span>Inside Climate News</span></li>
            <li className="flex items-center p-2 rounded-md border bg-card-foreground/5"><span>The Guardian</span></li>
          </ul>
        </CardContent>
      </Card>
    </main>
  );
}

function DisclaimerDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Legal & Usage Disclaimer</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Legal & Usage Disclaimer</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-4 text-sm text-muted-foreground">
            <h3 className="text-base font-semibold text-foreground">Social Listening Automation</h3>
            <p>This note outlines the legal and ethical framework for using automated RSS tools for internal marketing research and content strategy.</p>
            
            <h4 className="font-semibold text-foreground mt-4">1. Legality of Data Extraction</h4>
            <ul className="list-disc space-y-1 pl-5">
              <li><strong>Publicly Available Data:</strong> Under current legal precedents, scraping or extracting data that is publicly accessible without a login is generally not considered a violation of the Computer Fraud and Abuse Act (CFAA).</li>
              <li><strong>Official Channels:</strong> Using Reddit's native RSS feeds (`.rss` endpoints) constitutes the use of an officially provided feature, which significantly lowers legal risk compared to aggressive scraping.</li>
            </ul>

            <h4 className="font-semibold text-foreground mt-4">2. Purpose: Analysis vs. Distribution</h4>
            <ul className="list-disc space-y-1 pl-5">
                <li><strong>Internal Analysis (Safe):</strong> Using data to identify trends, keyword frequency, and sentiment for internal strategy (Social Listening) falls under Fair Use (U.S. copyright law). You are transforming raw data into original insights.</li>
                <li><strong>Republishing (Risk):</strong> Legal risks increase if data is republished, used to create a competing platform, or used to build a commercial database.</li>
            </ul>

            <h4 className="font-semibold text-foreground mt-4">3. Terms of Service (ToS) Compliance</h4>
            <ul className="list-disc space-y-1 pl-5">
                <li><strong>Reddit:</strong> RSS is an official feature. For higher volume or commercial app development, the official Reddit API should be used to comply with their "Responsible Builder" policy.</li>
            </ul>
            
            <h4 className="font-semibold text-foreground mt-4">4. Best Practices for Compliance</h4>
            <ul className="list-disc space-y-1 pl-5">
                <li><strong>Rate Limiting:</strong> Ensure the tool pings servers at reasonable intervals (e.g., weekly) to avoid "Denial of Service" behavior.</li>
                <li><strong>No PII:</strong> Do not collect or store Personally Identifiable Information (names, locations, contact info).</li>
                <li><strong>Attribution:</strong> Maintain links back to original sources for internal reference.</li>
            </ul>

            <p className="pt-2"><strong>Conclusion:</strong> This tool is intended for non-commercial, internal research purposes. It automates the manual process of social listening, which is a standard industry practice.</p>

            <div className="border-t my-4"></div>

            <h3 className="text-base font-semibold text-foreground">Legal & Usage Disclaimer: Social Listening Automation (US & India)</h3>
            <p>This section adds the legal framework for using automated Reddit RSS tools under both US and Indian law.</p>

            <h4 className="font-semibold text-foreground mt-4">1. United States Law (Reddit's Jurisdiction)</h4>
            <ul className="list-disc space-y-1 pl-5">
                <li><strong>Public Data & CFAA:</strong> In the US, courts (e.g., hiQ Labs v. LinkedIn) have generally ruled that scraping publicly available data does not violate the Computer Fraud and Abuse Act (CFAA).</li>
                <li><strong>Fair Use:</strong> Collecting data for internal analysis and "Social Listening" is widely considered Fair Use under US copyright law, as it is transformative.</li>
                <li><strong>RSS Policy:</strong> Reddit's native RSS feeds are an official, public-facing feature.</li>
            </ul>

            <h4 className="font-semibold text-foreground mt-4">2. Indian Law (User Jurisdiction)</h4>
            <ul className="list-disc space-y-1 pl-5">
                <li><strong>Information Technology Act, 2000:</strong> Accessing public RSS feeds without bypassing security is generally not an offense under Section 43.</li>
                <li><strong>Copyright Act, 1957:</strong> Section 52(1)(a) provides for "Fair Dealing" for the purpose of private or personal use, including research.</li>
                <li><strong>Privacy (DPDP Act 2023):</strong> Compliant as long as the tool analyzes trends and topics rather than harvesting "Personal Data" (PII) of individuals.</li>
            </ul>

            <p className="pt-2"><strong>Conclusion:</strong> This tool is a legally defensible automated Social Listening aid for internal research in the US and India.</p>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
