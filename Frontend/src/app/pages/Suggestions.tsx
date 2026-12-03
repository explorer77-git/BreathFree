import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth, Assessment } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import {
  Heart, Phone, Brain, Activity, Users, Book, CheckCircle2, ArrowLeft,
  Lightbulb, TrendingUp, TrendingDown, Star,
} from 'lucide-react';

import { AppShell } from '../components/AppShell';

interface PersonalizedTip {
  title: string;
  body: string;
  priority: 'high' | 'medium' | 'low';
  icon: React.ReactNode;
}

function priorityColor(p: PersonalizedTip['priority']) {
  if (p === 'high') return 'border-red-200 bg-red-50';
  if (p === 'medium') return 'border-yellow-200 bg-yellow-50';
  return 'border-blue-200 bg-blue-50';
}

function buildPersonalizedTips(latest: Assessment, baseline: Assessment | null): PersonalizedTip[] {
  const tips: PersonalizedTip[] = [];
  const improving = baseline?.healthScore != null && latest.healthScore != null ? latest.healthScore < baseline.healthScore : false;
  const bpHigh = latest.bloodPressureSystolic >= 130 || latest.bloodPressureDiastolic >= 80;
  const hrHigh = latest.heartRate > 90;
  const heavySmoker = latest.cigarettesPerDay > 20;
  const longSmoker = latest.yearsSmoking > 10;

  if (heavySmoker) {
    tips.push({
      title: 'Start with Nicotine Replacement Therapy',
      body: `You currently smoke ${latest.cigarettesPerDay} cigarettes per day. At this level, NRT (patch + gum/lozenge combined) doubles your quit success rate. Speak to your doctor about prescription options like varenicline for even better results.`,
      priority: 'high',
      icon: <Lightbulb className="size-5 text-red-600" />,
    });
  }

  if (bpHigh) {
    tips.push({
      title: 'Address Your Blood Pressure Urgently',
      body: `Your BP of ${latest.bloodPressureSystolic}/${latest.bloodPressureDiastolic} mmHg is above normal. Quitting smoking can reduce systolic BP by 5–10 mmHg within weeks. Until then, reduce salt, avoid caffeine before readings, and see your doctor if readings stay elevated.`,
      priority: 'high',
      icon: <Activity className="size-5 text-red-600" />,
    });
  }

  if (hrHigh) {
    tips.push({
      title: 'Reduce Heart Strain',
      body: `Your resting heart rate of ${latest.heartRate} bpm is elevated. Each cigarette raises heart rate by 10–20 bpm for up to 30 minutes. Reducing or eliminating cigarettes will bring this down significantly. Add 20 minutes of gentle walking daily for compounding benefit.`,
      priority: 'high',
      icon: <Heart className="size-5 text-orange-600" />,
    });
  }

  if (longSmoker && !improving) {
    tips.push({
      title: 'Long-Term Smoker Plan',
      body: `With ${latest.yearsSmoking} years of smoking, gradual reduction may work better than cold turkey. Try cutting by 2 cigarettes per week and combine with counseling. Pack-years of ${((latest.cigarettesPerDay / 20) * latest.yearsSmoking).toFixed(1)} means earlier detection screenings may be advisable.`,
      priority: 'medium',
      icon: <Brain className="size-5 text-purple-600" />,
    });
  }

  if (improving && baseline && latest.healthScore != null && baseline.healthScore != null) {
    tips.push({
      title: 'You Are Improving — Keep It Up',
      body: `Your estimated impact score is ${Math.abs(latest.healthScore - baseline.healthScore)} points lower since your baseline. Your cigarettes are down from ${baseline.cigarettesPerDay} to ${latest.cigarettesPerDay}/day. Maintain this momentum by setting a new milestone: reach 0 cigarettes within the next 30 days.`,
      priority: 'medium',
      icon: <TrendingUp className="size-5 text-green-600" />,
    });
  }

  if (latest.motivationLevel >= 7) {
    tips.push({
      title: 'Set Your Quit Date This Week',
      body: `Your motivation score of ${latest.motivationLevel}/10 is strong. Research shows acting within 7 days of high motivation is most effective. Pick a date in the next 5 days, tell 3 people, and remove all smoking paraphernalia from your home tonight.`,
      priority: 'medium',
      icon: <Star className="size-5 text-blue-600" />,
    });
  }

  if (latest.previousQuitAttempts > 2) {
    tips.push({
      title: 'Try a Different Approach This Time',
      body: `With ${latest.previousQuitAttempts} previous quit attempts, changing your strategy improves odds. If you tried cold turkey, try NRT. If you tried NRT alone, add behavioral counseling. The most effective combo is medication + structured support — ask your doctor about it.`,
      priority: 'medium',
      icon: <Brain className="size-5 text-purple-600" />,
    });
  }

  // Always add a cardiovascular exercise tip
  tips.push({
    title: 'Cardiovascular Exercise',
    body: 'Even 20 minutes of brisk walking per day reduces cravings for up to 50 minutes afterward. Exercise also directly improves blood pressure and heart rate over time — compounding with reduced smoking for maximum cardiac benefit.',
    priority: 'low',
    icon: <Activity className="size-5 text-blue-600" />,
  });

  return tips;
}

export function Suggestions() {
  const navigate = useNavigate();
  const { user, getLatestAssessment, getBaselineAssessment, getAllAssessments } = useAuth();
  const [latest, setLatest] = useState<Assessment | null>(null);
  const [baseline, setBaseline] = useState<Assessment | null>(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    const l = getLatestAssessment();
    if (!l) { navigate('/assessment'); return; }
    setLatest(l);
    setBaseline(getBaselineAssessment());
  }, [user]);

  if (!latest) return null;

  const allCount = getAllAssessments().length;
  const tips = buildPersonalizedTips(latest, baseline);
  const baselineDelta = baseline?.healthScore != null && !latest.isBaseline && latest.healthScore != null ? latest.healthScore - baseline.healthScore : null;

  return (
    <AppShell active="suggestions"><div className="bf-page">
      {/* Header */}

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-8 text-center">
          <h2 className="text-4xl mb-2">Your Personalized Health Plan</h2>
          <p className="text-xl text-gray-600">
            Tailored to {user?.name.split(' ')[0]}'s data across {allCount} assessment{allCount > 1 ? 's' : ''}
          </p>
          {baselineDelta !== null && (
            <div className={`inline-flex items-center gap-2 mt-3 px-4 py-2 rounded-full text-sm font-medium ${
              baselineDelta < 0 ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {baselineDelta < 0
                ? <><TrendingDown className="size-4" /> Estimated impact score down {Math.abs(baselineDelta)} points since baseline</>
                : <><TrendingUp className="size-4" /> Estimated impact score up {baselineDelta} points from baseline</>}
            </div>
          )}
        </div>

        <Tabs defaultValue="personal" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 max-w-xl mx-auto">
            <TabsTrigger value="personal">Your Plan</TabsTrigger>
            <TabsTrigger value="strategies">Strategies</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="daily">Daily Tips</TabsTrigger>
          </TabsList>

          {/* Personalized Plan */}
          <TabsContent value="personal" className="space-y-4">
            <Card className="border-blue-200 bg-blue-50/40">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`size-12 rounded-full flex items-center justify-center text-lg font-bold ${
                    latest.healthScore != null ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                  }`}>{latest.healthScore ?? '—'}</div>
                  <div>
                    <div className="font-semibold">Estimated Health Impact Score</div>
                    <div className="text-sm text-gray-600">{latest.cigarettesPerDay} cigs/day · HR {latest.heartRate} · BP {latest.bloodPressureSystolic}/{latest.bloodPressureDiastolic}</div>
                  </div>
                  <Badge variant="outline" className="ml-auto">{latest.yearsSmoking}yr smoker</Badge>
                </div>
                <p className="text-sm text-gray-700">
                  The recommendations below are generated specifically from your assessment history. High-priority items address immediate health risks; medium and low priorities support long-term improvement.
                </p>
              </CardContent>
            </Card>

            {tips.map((tip, i) => (
              <Card key={i} className={`border ${priorityColor(tip.priority)}`}>
                <CardContent className="p-5">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 mt-0.5">{tip.icon}</div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{tip.title}</h4>
                        <Badge variant="outline" className={`text-xs ${
                          tip.priority === 'high' ? 'border-red-300 text-red-700' :
                          tip.priority === 'medium' ? 'border-yellow-300 text-yellow-700' :
                          'border-blue-300 text-blue-700'
                        }`}>{tip.priority} priority</Badge>
                      </div>
                      <p className="text-sm text-gray-700">{tip.body}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Proven Strategies */}
          <TabsContent value="strategies" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="size-6 text-purple-600" /> Evidence-Based Quit Strategies
                </CardTitle>
                <CardDescription>Methods with the highest success rates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { n: 1, title: 'Set a Quit Date', color: 'blue', body: 'Choose a date within 2 weeks. Gives you time to prepare while maintaining momentum. Mark it and tell people.' },
                  { n: 2, title: 'Identify Your Triggers', color: 'green', body: 'Track when you smoke, what you\'re doing, and how you feel for one week. Common triggers: stress, coffee, alcohol, social situations.' },
                  { n: 3, title: 'Nicotine Replacement Therapy', color: 'purple', body: 'NRT can double quit success rates. Options: patches (steady relief), gum/lozenges (on-demand), nasal spray/inhaler (prescription). Consult your doctor.' },
                  { n: 4, title: 'Prescription Medications', color: 'orange', body: 'Varenicline (Chantix) or bupropion (Zyban) significantly improve quit rates, especially for heavy smokers. Ask your doctor.' },
                  { n: 5, title: 'Behavioral Support', color: 'pink', body: 'Combine medication with counseling for best results. Individual or group counseling helps develop coping strategies and sustain motivation.' },
                ].map(({ n, title, color, body }) => (
                  <div key={n} className={`p-4 bg-${color}-50 rounded-lg border border-${color}-200`}>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <CheckCircle2 className={`size-5 text-${color}-600`} />
                      {n}. {title}
                    </h4>
                    <p className="text-sm text-gray-700 ml-7">{body}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-500">
              <CardHeader>
                <CardTitle>Recommended Approach for You</CardTitle>
                <CardDescription>Based on your assessment profile</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {latest.cigarettesPerDay > 20 && (
                  <p className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="size-5 text-green-600 flex-shrink-0 mt-0.5" />
                    Start with combination NRT (patch + gum) and consider prescription medication
                  </p>
                )}
                {latest.previousQuitAttempts > 2 && (
                  <p className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="size-5 text-green-600 flex-shrink-0 mt-0.5" />
                    Try a different strategy than before — consider professional counseling or a structured quit program
                  </p>
                )}
                {latest.motivationLevel >= 7 && (
                  <p className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="size-5 text-green-600 flex-shrink-0 mt-0.5" />
                    Your high motivation ({latest.motivationLevel}/10) is your strongest asset — set your quit date within 5 days
                  </p>
                )}
                <p className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="size-5 text-green-600 flex-shrink-0 mt-0.5" />
                  Build a support network: tell at least 3 people your quit date
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources */}
          <TabsContent value="resources" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="size-5 text-blue-600" /> Quitlines
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-3 bg-gray-50 rounded border">
                    <div className="font-semibold">National Quitline</div>
                    <div className="text-xl text-blue-600 font-bold">1-800-QUIT-NOW</div>
                    <p className="text-xs text-gray-600 mt-1">Free counseling in all 50 states</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded border">
                    <div className="font-semibold">Crisis Lifeline</div>
                    <div className="text-xl text-blue-600 font-bold">988</div>
                    <p className="text-xs text-gray-600 mt-1">Available 24/7 if you need more support</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Book className="size-5 text-green-600" /> Online Resources
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: 'Smokefree.gov', desc: 'Free quit plan, text programs, and mobile apps' },
                    { name: 'American Lung Association', desc: 'Freedom From Smoking program' },
                    { name: 'CDC Tips From Former Smokers', desc: 'Real stories and practical advice' },
                  ].map(({ name, desc }) => (
                    <div key={name} className="p-3 bg-gray-50 rounded border">
                      <div className="font-semibold text-sm">{name}</div>
                      <p className="text-xs text-gray-600">{desc}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="size-5 text-purple-600" /> Mobile Apps
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: 'quitSTART', desc: 'Track cravings, see health improvements, earn badges' },
                    { name: 'Smoke Free', desc: 'Daily missions, money saved tracker, health stats' },
                    { name: 'Quit Genius', desc: 'CBT-based program with personalized coaching' },
                  ].map(({ name, desc }) => (
                    <div key={name} className="p-3 bg-gray-50 rounded border">
                      <div className="font-semibold text-sm">{name}</div>
                      <p className="text-xs text-gray-600">{desc}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="size-5 text-orange-600" /> Support Groups
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: 'Nicotine Anonymous', desc: '12-step program for nicotine addiction recovery' },
                    { name: 'Reddit r/stopsmoking', desc: 'Active online community with daily support' },
                    { name: 'Local Hospital Programs', desc: 'Many hospitals offer free or low-cost quit programs' },
                  ].map(({ name, desc }) => (
                    <div key={name} className="p-3 bg-gray-50 rounded border">
                      <div className="font-semibold text-sm">{name}</div>
                      <p className="text-xs text-gray-600">{desc}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Daily Tips */}
          <TabsContent value="daily" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Practical Daily Actions</CardTitle>
                <CardDescription>Small habits that create measurable change</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { label: 'Morning Routine', items: ['Start with deep breathing', 'Drink water before coffee', 'Eat a healthy breakfast', 'Note your cigarette count goal'] },
                    { label: 'Managing Cravings', items: ['Wait 5 min — cravings pass', 'Chew gum or eat carrot sticks', 'Take a short walk outside', 'Call a supportive contact'] },
                    { label: 'Avoid Triggers', items: ['Limit alcohol consumption', 'Change your daily route', 'Remove all smoking paraphernalia', 'Identify smoking-linked habits to replace'] },
                    { label: 'Stress Management', items: ['5-minute meditation app', 'Exercise at least 20 min', 'Get 7-8 hrs sleep', 'Progressive muscle relaxation'] },
                    { label: 'Heart Health Habits', items: ['Reduce salt intake', 'Eat more fruits and vegetables', 'Stay hydrated', 'Monitor BP weekly'] },
                    { label: 'Stay Motivated', items: ['Track money saved daily', 'Write your reasons for quitting', 'Reward yourself at milestones', 'Track your BreathFree score'] },
                  ].map(({ label, items }) => (
                    <div key={label} className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2 text-sm">{label}</h4>
                      <ul className="text-sm space-y-1 text-gray-700 list-disc list-inside">
                        {items.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>The 4 Ds for Cravings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { d: 'Delay', color: 'blue', text: 'Wait 5–10 minutes. Most cravings pass within this window.' },
                    { d: 'Deep Breathe', color: 'green', text: 'Inhale 5 sec · hold 5 · exhale 5. Repeat 3 times.' },
                    { d: 'Drink Water', color: 'purple', text: 'Sip cold water slowly — satisfies the hand-to-mouth habit.' },
                    { d: 'Do Something', color: 'orange', text: 'Walk, call someone, play a game — break the pattern.' },
                  ].map(({ d, color, text }) => (
                    <div key={d} className={`p-4 bg-${color}-50 rounded-lg`}>
                      <h4 className={`text-base font-semibold mb-1 text-${color}-700`}>{d}</h4>
                      <p className="text-sm text-gray-700">{text}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="text-center space-y-4 py-6">
              <h3 className="text-2xl font-semibold">You Can Do This</h3>
              <p className="text-gray-600 max-w-xl mx-auto">
                Every assessment you complete here is evidence of commitment. Your data tells the real story — track it honestly, act on the recommendations, and your score will improve.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button size="lg" onClick={() => navigate('/assessment')}>Take Next Assessment</Button>
                <Button size="lg" variant="outline" onClick={() => navigate('/dashboard')}>Return to Dashboard</Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </AppShell>
  );
}
