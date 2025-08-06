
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
    className={`h-16 text-xl font-bold transition-transform active:scale-95 md:h-20 md:text-2xl ${className}`}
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
    if (currentOperand.includes('.') && digit === '.') return;
    if (currentOperand.length > 15) return;
    setCurrentOperand((prev) => (prev === '0' && digit !== '.' ? digit : prev + digit));
  };
  
  const chooseOperation = (op: Operation) => {
    if (currentOperand === '' && previousOperand === '') return;

    if (previousOperand !== '' && currentOperand !== '') {
        compute(false);
    }

    setOperation(op);
    
    if (currentOperand !== '') {
        setPreviousOperand(currentOperand);
        setCurrentOperand('');
    }
  };

  const compute = (shouldClearOperation = true) => {
    let result: number;
    const prev = parseFloat(previousOperand);
    const current = parseFloat(currentOperand || previousOperand);
    if (isNaN(prev) || isNaN(current)) return;

    switch (operation) {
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
    setHistory(prev => [`${previousOperand} ${operation} ${currentOperand} = ${formattedResult}`, ...prev]);
    setCurrentOperand(formattedResult);
    if (shouldClearOperation) {
        setOperation(undefined);
        setPreviousOperand('');
    } else {
        setPreviousOperand(formattedResult);
    }
  };

  const toggleSign = () => {
    const current = parseFloat(currentOperand);
    if (isNaN(current) || current === 0) return;
    setCurrentOperand(String(current * -1));
  }


  const handleHistoryClick = (calc: string) => {
    const result = calc.split('=')[1]?.trim();
    if(result) {
        setCurrentOperand(result);
    }
  }

  const displayValue = currentOperand || previousOperand || '0';

  return (
    <Card className="w-full max-w-xs rounded-2xl shadow-2xl bg-black border-gray-800 overflow-hidden">
      <CardHeader className="flex-row items-center justify-between p-4">
        <CardTitle className="text-3xl font-headline tracking-wider text-primary">Calc</CardTitle>
        <HistorySheet history={history} onClearHistory={() => setHistory([])} onHistoryClick={handleHistoryClick} />
      </CardHeader>

      <CardContent className="p-4">
        <div className="bg-gray-900/70 rounded-lg p-4 text-right mb-4 border border-gray-700">
          <p className="text-muted-foreground text-lg break-words h-7">
            {previousOperand} {operation}
          </p>
          <p className="text-5xl font-bold text-white break-words h-14">{displayValue}</p>
        </div>
      </CardContent>

      <CardFooter className="p-4 bg-gray-900/30">
        <div className="grid grid-cols-4 gap-2 w-full">
            <CalcButton variant="secondary" onClick={handleAllClear} className="bg-destructive/20 text-destructive hover:bg-destructive/30 hover:text-destructive-foreground">C</CalcButton>
            <CalcButton variant="secondary" onClick={toggleSign}><PlusSquare/></CalcButton>
            <CalcButton variant="secondary" onClick={() => {}} className="invisible">%</CalcButton>
            <CalcButton variant="secondary" onClick={() => chooseOperation('/')}><Divide/></CalcButton>

            {[7, 8, 9].map(n => <CalcButton key={n} variant="outline" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="secondary" onClick={() => chooseOperation('*')}><XIcon/></CalcButton>
            
            {[4, 5, 6].map(n => <CalcButton key={n} variant="outline" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="secondary" onClick={() => chooseOperation('-')}><Minus/></CalcButton>

            {[1, 2, 3].map(n => <CalcButton key={n} variant="outline" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="secondary" onClick={() => chooseOperation('+')}><Plus/></CalcButton>
            
            <CalcButton variant="outline" onClick={() => addDigit('0')} className="col-span-2">0</CalcButton>
            <CalcButton variant="outline" onClick={() => addDigit('.')}>.</CalcButton>
            <CalcButton variant="default" onClick={() => compute()} className="bg-primary hover:bg-accent"><Equal/></CalcButton>
        </div>
      </CardFooter>
    </Card>
  );
}
