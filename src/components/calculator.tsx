
"use client";

import { useState, type FC } from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HistorySheet } from './history-sheet';
import { useToast } from "@/hooks/use-toast"
import { Divide, Equal, Minus, Plus, PlusSquare, XIcon } from 'lucide-react';


type Operation = '+' | '-' | '*' | '/';

const CalcButton: FC<React.ComponentProps<typeof Button> & {label?: string}> = ({ children, className, label, ...props }) => (
  <Button
    className={`h-16 text-xl font-bold transition-all duration-150 ease-in-out hover:scale-105 active:scale-95 active:brightness-90 md:h-20 md:text-2xl rounded-lg shadow-md hover:shadow-lg ${className}`}
    aria-label={label || (typeof children === 'string' ? children : 'calculator button')}
    {...props}
  >
    {children}
  </Button>
);

export function Calculator() {
  const [currentOperand, setCurrentOperand] = useState('0');
  const [previousOperand, setPreviousOperand] = useState('');
  const [operation, setOperation] = useState<Operation | undefined>(undefined);
  const [history, setHistory] = useState<string[]>([]);
  const { toast } = useToast()

  const handleAllClear = () => {
    setCurrentOperand('0');
    setPreviousOperand('');
    setOperation(undefined);
  };

  const addDigit = (digit: string) => {
    if (digit === '.' && currentOperand.includes('.')) return;
    if (currentOperand.length > 15) return;
    
    if (operation && previousOperand && currentOperand === previousOperand) {
      setCurrentOperand(digit);
      return;
    }
    
    setCurrentOperand((prev) => (prev === '0' && digit !== '.' ? digit : prev + digit));
  };
  
  const chooseOperation = (op: Operation) => {
    if (previousOperand !== '' && currentOperand !== '' && operation) {
      compute(false);
      setOperation(op);
      setCurrentOperand(previousOperand); 
    } else {
      setOperation(op);
      if (currentOperand !== '') {
        setPreviousOperand(currentOperand);
      }
    }
  };

  const compute = (shouldClearOperation = true) => {
    let result: number;
    const prev = parseFloat(previousOperand);
    const current = parseFloat(currentOperand);

    if (isNaN(prev) || isNaN(current)) return;
    
    let tempOp = operation;
    if(currentOperand === previousOperand && operation) {
        // Keeps repeating the last operation on equals
    } else if (operation) {
        tempOp = operation;
    }

    switch (tempOp) {
      case '+':
        result = prev + current;
        break;
      case '-':
        result = prev - current;
        break;
      case '*':
        result = prev * current;
        break;
      case '/':
        result = prev / current;
        break;
      default:
        return;
    }

    if (!isFinite(result)) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Cannot divide by zero.",
        })
        handleAllClear();
        return;
    }

    const formattedResult = Number(result.toPrecision(15)).toString();
    if (shouldClearOperation) {
        setHistory(prev => [`${previousOperand} ${operation} ${currentOperand} = ${formattedResult}`, ...prev]);
        setCurrentOperand(formattedResult);
        setOperation(undefined);
        setPreviousOperand('');
    } else {
        setHistory(prev => [`${previousOperand} ${operation} ${currentOperand} = ${formattedResult}`, ...prev]);
        setPreviousOperand(formattedResult);
        setCurrentOperand(formattedResult);
    }
  };

  const toggleSign = () => {
    if (currentOperand === '0' || currentOperand === '') return;
    setCurrentOperand(String(parseFloat(currentOperand) * -1));
  }


  const handleHistoryClick = (calc: string) => {
    const result = calc.split('=')[1]?.trim();
    if(result) {
        setCurrentOperand(result);
    }
  }

  const displayValue = currentOperand || previousOperand || '0';

  return (
    <Card className="w-full max-w-sm rounded-2xl shadow-2xl bg-card border-border overflow-hidden">
      <CardHeader className="flex-row items-center justify-between p-4">
        <CardTitle className="text-3xl font-headline tracking-wider text-primary font-extrabold">Calc</CardTitle>
        <HistorySheet history={history} onClearHistory={() => setHistory([])} onHistoryClick={handleHistoryClick} />
      </CardHeader>

      <CardContent className="p-4">
        <div className="bg-background/50 rounded-lg p-4 text-right mb-4 border border-border">
          <p className="text-muted-foreground text-lg break-words h-7 font-mono">
            {previousOperand} {operation}
          </p>
          <p className="text-5xl font-bold text-foreground break-words h-14 font-mono">{displayValue}</p>
        </div>
      </CardContent>

      <CardFooter className="p-4 bg-background/30">
        <div className="grid grid-cols-4 gap-3 w-full">
            <CalcButton variant="secondary" onClick={handleAllClear} className="bg-destructive/80 text-destructive-foreground hover:bg-destructive">C</CalcButton>
            <CalcButton variant="secondary" onClick={toggleSign} className="text-lg">+/-</CalcButton>
            <CalcButton variant="secondary" onClick={() => addDigit('.')} >.</CalcButton>
            <CalcButton variant="secondary" onClick={() => chooseOperation('/')} className="bg-accent text-accent-foreground hover:bg-accent/90"><Divide/></CalcButton>

            {[7, 8, 9].map(n => <CalcButton key={n} variant="outline" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="secondary" onClick={() => chooseOperation('*')} className="bg-accent text-accent-foreground hover:bg-accent/90"><XIcon/></CalcButton>
            
            {[4, 5, 6].map(n => <CalcButton key={n} variant="outline" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="secondary" onClick={() => chooseOperation('-')} className="bg-accent text-accent-foreground hover:bg-accent/90"><Minus/></CalcButton>

            {[1, 2, 3].map(n => <CalcButton key={n} variant="outline" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="secondary" onClick={() => chooseOperation('+')} className="bg-accent text-accent-foreground hover:bg-accent/90"><Plus/></CalcButton>
            
            <CalcButton variant="outline" onClick={() => addDigit('0')} className="col-span-2">0</CalcButton>
            <CalcButton variant="default" onClick={() => compute()} className="bg-primary hover:bg-primary/90 text-primary-foreground col-span-2"><Equal className="w-8 h-8"/></CalcButton>
        </div>
      </CardFooter>
    </Card>
  );
}
