
"use client";

import { useState, type FC } from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HistorySheet } from './history-sheet';
import { useToast } from "@/hooks/use-toast"
import { Divide, Equal, Minus, Percent, Plus, XIcon } from 'lucide-react';


type Operation = '+' | '-' | '*' | '/';

const CalcButton: FC<React.ComponentProps<typeof Button> & {label?: string}> = ({ children, className, label, ...props }) => (
  <Button
    className={`h-16 text-2xl font-semibold transition-all duration-150 ease-in-out hover:brightness-125 active:brightness-90 md:h-20 md:text-3xl rounded-2xl shadow-lg hover:shadow-xl ${className}`}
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
    // Limit total length to prevent overflow
    if (currentOperand.length > 15) return;
    
    // If an operation is set and we haven't started typing a new number, start a new one.
    if (operation && previousOperand && currentOperand === previousOperand) {
      setCurrentOperand(digit);
      return;
    }
    
    // Default behavior
    setCurrentOperand((prev) => (prev === '0' && digit !== '.' ? digit : prev + digit));
  };
  
  const chooseOperation = (op: Operation) => {
    // Scenario: 12 + 7 - -> should compute 12+7, then set up for next operation
    if (previousOperand !== '' && currentOperand !== '' && operation && currentOperand !== previousOperand) {
      compute(false); // Compute but don't clear for next operation
      setOperation(op);
    } else {
      // Standard case: 12 + -> set op, store 12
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

    // Use toPrecision to handle floating point inaccuracies and limit total digits.
    const formattedResult = Number(result.toPrecision(15)).toString();
    if (shouldClearOperation) {
        // This is for '='
        setHistory(prev => [`${previousOperand} ${operation} ${currentOperand} = ${formattedResult}`, ...prev]);
        setCurrentOperand(formattedResult);
        setOperation(undefined);
        setPreviousOperand('');
    } else {
        // This is for chained operations e.g. 5 + 5 +
        setHistory(prev => [`${previousOperand} ${operation} ${currentOperand} = ${formattedResult}`, ...prev]);
        setPreviousOperand(formattedResult);
        setCurrentOperand(formattedResult);
        // The new operation is set in chooseOperation
    }
  };

  const toggleSign = () => {
    if (currentOperand === '0' || currentOperand === '') return;
    setCurrentOperand(String(parseFloat(currentOperand) * -1));
  }

  const handlePercent = () => {
    if (currentOperand === '0' || currentOperand === '') return;
    setCurrentOperand(String(parseFloat(currentOperand) / 100));
  };


  const handleHistoryClick = (calc: string) => {
    const result = calc.split('=')[1]?.trim();
    if(result) {
        setCurrentOperand(result);
    }
  }

  const displayValue = currentOperand;
  const secondaryDisplayValue = previousOperand ? `${previousOperand} ${operation || ''}` : '';

  return (
    <Card className="w-full max-w-sm rounded-3xl shadow-2xl bg-card border-none overflow-hidden">
      <CardHeader className="p-4 flex-row items-center justify-end">
        <HistorySheet history={history} onClearHistory={() => setHistory([])} onHistoryClick={handleHistoryClick} />
      </CardHeader>

      <CardContent className="p-6 pt-0">
        <div className="text-right">
          <p className="text-muted-foreground text-2xl h-8 font-mono break-words">
            {secondaryDisplayValue}
          </p>
          <p className="text-6xl font-bold text-foreground h-20 font-mono break-words">{displayValue}</p>
        </div>
      </CardContent>

      <CardFooter className="p-4 bg-background/20">
        <div className="grid grid-cols-4 gap-3 w-full">
            <CalcButton variant="secondary" onClick={handleAllClear} className="bg-accent text-accent-foreground hover:bg-accent">C</CalcButton>
            <CalcButton variant="secondary" onClick={toggleSign} className="bg-accent text-accent-foreground hover:bg-accent text-2xl">+/-</CalcButton>
            <CalcButton variant="secondary" onClick={handlePercent} className="bg-accent text-accent-foreground hover:bg-accent"><Percent/></CalcButton>
            <CalcButton variant="default" onClick={() => chooseOperation('/')} className="bg-primary text-primary-foreground hover:bg-primary/90"><Divide/></CalcButton>

            {[7, 8, 9].map(n => <CalcButton key={n} variant="secondary" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="default" onClick={() => chooseOperation('*')} className="bg-primary text-primary-foreground hover:bg-primary/90"><XIcon/></CalcButton>
            
            {[4, 5, 6].map(n => <CalcButton key={n} variant="secondary" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="default" onClick={() => chooseOperation('-')} className="bg-primary text-primary-foreground hover:bg-primary/90"><Minus/></CalcButton>

            {[1, 2, 3].map(n => <CalcButton key={n} variant="secondary" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="default" onClick={() => chooseOperation('+')} className="bg-primary text-primary-foreground hover:bg-primary/90"><Plus/></CalcButton>
            
            <CalcButton variant="secondary" onClick={() => addDigit('0')} className="col-span-2">0</CalcButton>
            <CalcButton variant="secondary" onClick={() => addDigit('.')} className="bg-accent text-accent-foreground hover:bg-accent" >.</CalcButton>
            <CalcButton variant="default" onClick={() => compute()} className="bg-primary hover:bg-primary/90 text-primary-foreground"><Equal /></CalcButton>
        </div>
      </CardFooter>
    </Card>
  );
}
