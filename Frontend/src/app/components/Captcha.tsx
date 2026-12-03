import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface CaptchaProps {
  onVerify: (isValid: boolean) => void;
}

export function Captcha({ onVerify }: CaptchaProps) {
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [isVerified, setIsVerified] = useState(false);

  const generateQuestion = () => {
    setNum1(Math.floor(Math.random() * 10) + 1);
    setNum2(Math.floor(Math.random() * 10) + 1);
    setUserAnswer('');
    setIsVerified(false);
    onVerify(false);
  };

  useEffect(() => {
    generateQuestion();
  }, []);

  useEffect(() => {
    if (userAnswer === '') {
      setIsVerified(false);
      onVerify(false);
      return;
    }

    const correctAnswer = num1 + num2;
    const isCorrect = parseInt(userAnswer) === correctAnswer;
    setIsVerified(isCorrect);
    onVerify(isCorrect);
  }, [userAnswer, num1, num2]);

  return (
    <div className="space-y-3">
      <label className="block text-sm">
        Verify you're human
      </label>
      <div className="flex items-center gap-3">
        <div className="flex-1 flex items-center gap-3 p-4 bg-gray-100 rounded-lg border border-gray-300">
          <div className="flex items-center gap-2 select-none">
            <span className="text-2xl font-mono bg-white px-3 py-2 rounded border-2 border-gray-400 shadow-sm">
              {num1}
            </span>
            <span className="text-xl">+</span>
            <span className="text-2xl font-mono bg-white px-3 py-2 rounded border-2 border-gray-400 shadow-sm">
              {num2}
            </span>
            <span className="text-xl">=</span>
          </div>
          <Input
            type="number"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="?"
            className={`w-20 text-center ${
              userAnswer && isVerified
                ? 'border-green-500 bg-green-50'
                : userAnswer && !isVerified
                ? 'border-red-500 bg-red-50'
                : ''
            }`}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={generateQuestion}
          title="Refresh question"
        >
          <RefreshCw className="size-4" />
        </Button>
      </div>
      {userAnswer && !isVerified && (
        <p className="text-sm text-red-600">Incorrect answer. Please try again.</p>
      )}
      {isVerified && (
        <p className="text-sm text-green-600">✓ Verified</p>
      )}
    </div>
  );
}
