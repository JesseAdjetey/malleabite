import React from 'react';
import PatternManager from '@/components/patterns/PatternManager';
import { Button } from '@/components/ui/button';
import { Home, Loader2, Repeat } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { springs } from '@/lib/animations';
import { useUsageLimits } from '@/hooks/use-usage-limits';

export default function PatternsPage() {
  const navigate = useNavigate();
  const { limits, loading: limitsLoading } = useUsageLimits();

  if (limitsLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!limits.canUseRecurring) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center">
        <div className="max-w-md mx-auto space-y-6">
          <div className="relative">
            <div className="absolute -inset-2 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-2xl blur-xl opacity-40 animate-pulse" />
            <div className="relative bg-gray-950 p-4 rounded-2xl border border-yellow-500/30 inline-block">
              <Repeat className="h-12 w-12 text-yellow-500 animate-spin" style={{ animationDuration: '6s' }} />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Unlock Recurring Patterns</h1>
            <p className="text-muted-foreground text-sm">
              Recurring patterns allow you to schedule repeating blocks of time automatically. Upgrade to Pro to manage advanced time blocking routines.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => navigate('/')} variant="ghost" className="rounded-xl">
              Back to Dashboard
            </Button>
            <Button onClick={() => navigate('/pricing')} className="rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-black font-semibold border-none">
              View Premium Plans
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={springs.page}
      className="min-h-screen bg-background pb-20 md:pb-4"
    >
      <div className="container mx-auto py-8 px-4 max-w-5xl">
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
            className="hover:bg-white/10"
          >
            <Home className="h-5 w-5" />
            <span className="sr-only">Back to Dashboard</span>
          </Button>
          <h1 className="text-2xl font-bold">Recurring Patterns</h1>
        </div>
        <PatternManager />
      </div>
    </motion.div>
  );
}
