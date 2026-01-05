import React from 'react';
import { InterviewReport } from '../types/interview';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InterviewReportViewProps {
  report: InterviewReport;
  onClose: () => void;
}

export const InterviewReportView: React.FC<InterviewReportViewProps> = ({ report, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <Card className="w-full max-w-4xl h-[90vh] flex flex-col shadow-2xl border-primary/20">
        <CardHeader className="flex flex-row items-center justify-between border-b py-4">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
                Interview Performance Report
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-4 w-4" />
            </Button>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full p-6">
            <div className="space-y-8 pb-10">
              {/* Executive Summary & Verdict */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-2">
                    <h3 className="text-lg font-semibold text-primary">Executive Summary</h3>
                    <p className="text-muted-foreground leading-relaxed">{report.executive_summary}</p>
                </div>
                <div className="space-y-2 flex flex-col items-start md:items-end">
                    <h3 className="text-lg font-semibold text-primary">Final Verdict</h3>
                    <Badge 
                        variant={
                            report.final_verdict.toLowerCase().includes('strong') ? "default" :
                            report.final_verdict.toLowerCase().includes('no') || report.final_verdict.toLowerCase().includes('weak') ? "destructive" : "secondary"
                        } 
                        className="text-lg px-6 py-2"
                    >
                      {report.final_verdict}
                    </Badge>
                </div>
              </div>

              <Separator />

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-green-200 bg-green-50/50 dark:bg-green-950/10 dark:border-green-900/30">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-green-700 dark:text-green-400 text-lg">Strengths</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="list-disc pl-5 space-y-2">
                            {report.strengths.map((s, i) => (
                                <li key={i} className="text-sm text-foreground/90">{s}</li>
                            ))}
                            {report.strengths.length === 0 && <li className="text-sm text-muted-foreground italic">No specific strengths identified.</li>}
                        </ul>
                    </CardContent>
                </Card>
                <Card className="border-red-200 bg-red-50/50 dark:bg-red-950/10 dark:border-red-900/30">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-red-700 dark:text-red-400 text-lg">Areas for Improvement</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="list-disc pl-5 space-y-2">
                            {report.areas_for_improvement.map((s, i) => (
                                <li key={i} className="text-sm text-foreground/90">{s}</li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
              </div>

              <Separator />

              {/* Detailed Analysis */}
              <section>
                <h3 className="text-xl font-semibold mb-6 text-primary">Detailed Answer Analysis</h3>
                <div className="space-y-8">
                  {report.detailed_analysis.map((item, index) => (
                    <div key={index} className="space-y-4 border rounded-lg p-5 bg-card shadow-sm">
                        <div className="flex items-start gap-3">
                            <Badge variant="outline" className="mt-1 shrink-0">Q{index + 1}</Badge>
                            <h4 className="font-semibold text-lg">{item.question}</h4>
                        </div>
                        
                        <div className="pl-0 md:pl-12 space-y-4">
                            <div>
                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Your Answer</span>
                                <p className="text-sm text-muted-foreground mt-1 p-3 bg-muted/50 rounded-md border">{item.answer_summary}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">Critique</span>
                                    <div className="mt-1 p-3 bg-red-50 dark:bg-red-950/20 rounded-md border border-red-100 dark:border-red-900/30 text-sm">
                                        {item.critique}
                                        {item.irony_sarcasm && (
                                            <div className="mt-2 text-amber-600 dark:text-amber-500 italic border-t border-red-200 dark:border-red-800 pt-2">
                                                💡 {item.irony_sarcasm}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-xs font-bold text-green-600 dark:text-green-400 uppercase tracking-wider">Gold Standard</span>
                                    <div className="mt-1 p-3 bg-green-50 dark:bg-green-950/20 rounded-md border border-green-100 dark:border-green-900/30 text-sm">
                                        {item.gold_standard}
                                    </div>
                                </div>
                            </div>
                            
                            {item.missing_ingredients && (
                                <div>
                                    <span className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Missing Ingredients</span>
                                    <p className="text-sm mt-1 text-muted-foreground">{item.missing_ingredients}</p>
                                </div>
                            )}
                        </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};
