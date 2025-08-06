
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
import { Asterisk, Divide, Equal, Minus, Percent, Plus, PlusSquare, XIcon } from 'lucide-react';

const SquareRootIcon: FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M4 12h2l2 5 2-10 2 5h2"/>
        <path d="m9 21-5-9"/>
        <path d="M20 21h-3a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1h3"/>
    </svg>
);


type Operation = '+' | '-' | '*' | '/' | '^';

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
  const [memory, setMemory] = useState<number>(0);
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
    if (previousOperand === '') {
        setOperation(op);
        setPreviousOperand(currentOperand);
        setCurrentOperand('');
        return;
    }
    if (currentOperand === '') {
        setOperation(op);
        return;
    }
    compute(false);
    setOperation(op);
    setCurrentOperand('');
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
      case '^':
        result = Math.pow(prev, current);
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

  const handleScientific = (func: string) => {
    const current = parseFloat(currentOperand);
    if (isNaN(current)) return;

    let result: number;
    let funcName = func;

    switch(func) {
        case 'sin': result = Math.sin(current * Math.PI / 180); break;
        case 'cos': result = Math.cos(current * Math.PI / 180); break;
        case 'tan': result = Math.tan(current * Math.PI / 180); break;
        case 'ln': result = Math.log(current); break;
        case 'log': result = Math.log10(current); funcName = 'log₁₀'; break;
        case '√': result = Math.sqrt(current); funcName = 'sqrt'; break;
        case '+/-': result = current * -1; break;
        case '%': result = current / 100; break;
        default: return;
    }
    
    if (isNaN(result) || !isFinite(result)) {
      toast({ variant: "destructive", title: "Invalid Input", description: `Cannot perform ${funcName} on this number.` });
      return;
    }

    const formattedResult = Number(result.toPrecision(15)).toString();
    setHistory(prev => [`${funcName}(${currentOperand}) = ${formattedResult}`, ...prev]);
    setCurrentOperand(formattedResult);
  }

  const handleMemory = (memOp: 'M+' | 'M-' | 'MR' | 'MC') => {
    const current = parseFloat(currentOperand);
    switch(memOp) {
        case 'MC': setMemory(0); break;
        case 'MR': setCurrentOperand(String(memory)); break;
        case 'M+': if (!isNaN(current)) setMemory(m => m + current); break;
        case 'M-': if (!isNaN(current)) setMemory(m => m - current); break;
    }
  }

  const handleHistoryClick = (calc: string) => {
    const result = calc.split('=')[1]?.trim();
    if(result) {
        setCurrentOperand(result);
    }
  }

  const displayValue = currentOperand || previousOperand || '0';

  return (
    <Card className="w-full max-w-sm rounded-2xl shadow-2xl bg-black border-gray-800 overflow-hidden">
      <CardHeader className="flex-row items-center justify-between p-4">
        <CardTitle className="text-3xl font-headline tracking-wider text-primary">Calc-X</CardTitle>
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
            {['sin', 'cos', 'tan', '√', 'log', 'ln', 'xʸ', '%'].map(op => (
                <CalcButton key={op} variant="secondary" onClick={() => (op === 'xʸ' ? chooseOperation('^') : handleScientific(op))} label={op}>{op === '√' ? <SquareRootIcon/> : op}</CalcButton>
            ))}

            <CalcButton variant="secondary" onClick={() => handleMemory('M+')} label="Memory Add">M+</CalcButton>
            <CalcButton variant="secondary" onClick={() => handleMemory('M-')} label="Memory Subtract">M-</CalcButton>
            <CalcButton variant="secondary" onClick={() => handleMemory('MR')} label="Memory Recall">MR</CalcButton>
            <CalcButton variant="secondary" onClick={() => handleMemory('MC')} label="Memory Clear">MC</CalcButton>

            <CalcButton variant="secondary" onClick={handleAllClear} className="bg-destructive/20 text-destructive hover:bg-destructive/30 hover:text-destructive-foreground">C</CalcButton>
            <CalcButton variant="secondary" onClick={() => handleScientific('+/-')}><PlusSquare/></CalcButton>
            <CalcButton variant="secondary" onClick={() => chooseOperation('/')}><Divide/></CalcButton>
            <CalcButton variant="secondary" onClick={() => chooseOperation('*')}><XIcon/></CalcButton>

            {[7, 8, 9].map(n => <CalcButton key={n} variant="outline" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="secondary" onClick={() => chooseOperation('-')}><Minus/></CalcButton>

            {[4, 5, 6].map(n => <CalcButton key={n} variant="outline" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="secondary" onClick={() => chooseOperation('+')}><Plus/></CalcButton>
            
            {[1, 2, 3].map(n => <CalcButton key={n} variant="outline" onClick={() => addDigit(String(n))}>{n}</CalcButton>)}
            <CalcButton variant="default" onClick={() => compute()} className="row-span-2 bg-primary hover:bg-accent"><Equal/></CalcButton>

            <CalcButton variant="outline" onClick={() => addDigit('0')} className="col-span-2">0</CalcButton>
            <CalcButton variant="outline" onClick={() => addDigit('.')}>.</CalcButton>
        </div>
      </CardFooter>
    </Card>
  );
}
