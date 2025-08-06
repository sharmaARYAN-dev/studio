"use client"
import type { FC } from 'react';
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, Trash2 } from "lucide-react";

interface HistorySheetProps {
  history: string[];
  onClearHistory: () => void;
  onHistoryClick: (calculation: string) => void;
}

export const HistorySheet: FC<HistorySheetProps> = ({ history, onClearHistory, onHistoryClick }) => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon">
          <History className="h-6 w-6 text-primary hover:text-accent transition-colors" />
          <span className="sr-only">View Calculation History</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Calculation History</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-grow my-4 pr-4">
          {history.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground text-center py-8">No history yet.</p>
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-2">
              {history.map((calc, index) => (
                <div key={index} className="text-sm p-3 rounded-md hover:bg-accent/20 cursor-pointer transition-colors" onClick={() => onHistoryClick(calc)}>
                  <p className="text-muted-foreground text-right truncate">{calc.split('=')[0]}=</p>
                  <p className="text-xl text-right font-bold text-foreground">{calc.split('=')[1]}</p>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <SheetFooter>
          <Button variant="destructive" onClick={onClearHistory} disabled={history.length === 0} className="w-full">
            <Trash2 className="mr-2 h-4 w-4" /> Clear History
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
