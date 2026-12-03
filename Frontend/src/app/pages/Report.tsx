import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useAuth, Assessment } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import {
  Heart, AlertTriangle, TrendingUp, TrendingDown, Minus, Calendar,
  Cigarette, ArrowRight, Activity, Download, BarChart2, User, ClipboardList,
} from 'lucide-react';
import { Alert, AlertDescription } from '../components/ui/alert';
import { format } from 'date-fns';

import { AppShell } from '../components/AppShell';

import { getHealthImpactBand, getHealthImpactTone } from '../lib/healthScore';

function getBPCategory(sys: number, dia: number) {
  if (sys < 120 && dia < 80) return { label: 'Normal', color: 'text-green-600', bg: 'bg-green-50 border-green-200' };
  if (sys < 130 && dia < 80) return { label: 'Elevated', color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200' };
  if ((sys >= 130 && sys < 140) || (dia >= 80 && dia < 90)) return { label: 'Stage 1 Hypertension', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200' };
  return { label: 'Stage 2 Hypertension', color: 'text-red-600', bg: 'bg-red-50 border-red-200' };
}

function getHRCategory(hr: number) {
  if (hr < 60) return { label: 'Low (Bradycardia)', color: 'text-blue-600' };
  if (hr <= 100) return { label: 'Normal', color: 'text-green-600' };
  return { label: 'High (Tachycardia)', color: 'text-red-600' };
}

function DeltaBadge({ current, baseline, lowerIsBetter = false }: { current: number; baseline: number; lowerIsBetter?: boolean }) {
  const d = current - baseline;
  if (Math.abs(d) < 1) return <span className="text-xs text-gray-400">No change</span>;
  const improved = lowerIsBetter ? d < 0 : d > 0;
  return (
    <span className={`text-xs font-medium flex items-center gap-0.5 ${improved ? 'text-green-600' : 'text-red-600'}`}>
      {improved ? (lowerIsBetter ? <TrendingDown className="size-3" /> : <TrendingUp className="size-3" />) : (lowerIsBetter ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />)}
      {d > 0 ? '+' : ''}{d.toFixed(0)} vs baseline
    </span>
  );
}

export function Report() {
  const navigate = useNavigate();
  const {
    user,
    authReady,
    getAllAssessments,
    refreshAssessments,
  } = useAuth();
  
  const [assessmentsLoaded, setAssessmentsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const printRef = useRef<HTMLDivElement>(null);
  
  const allAssessments = getAllAssessments();
  const result = allAssessments[0] ?? null;
  const baseline = allAssessments.find((a) => a.isBaseline) ?? null;
  
  useEffect(() => {
    if (!authReady) return;
  
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }
  
    let cancelled = false;
  
    setAssessmentsLoaded(false);
    setLoadError(null);
  
    refreshAssessments()
      .catch((error) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Unable to load assessments.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setAssessmentsLoaded(true);
      });
  
    return () => {
      cancelled = true;
    };
  }, [authReady, user?.email, navigate, refreshAssessments]);
  
  if (!authReady || !user || !assessmentsLoaded) {
    return null;
  }
  
  if (loadError) {
    return (
      <AppShell active="reports">
        <div className="bf-page p-8">
          <p>Unable to load your report: {loadError}</p>
          <Button onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </AppShell>
    );
  }
  
  if (!result) {
    return (
      <AppShell active="reports">
        <div className="bf-page p-8">
          <p>No assessments found. Complete your first assessment to generate a report.</p>
          <Button onClick={() => navigate('/assessment')}>
            Start Assessment
          </Button>
        </div>
      </AppShell>
    );
  }

  const isBaseline = result.isBaseline;
  
  const packYears = (result.cigarettesPerDay / 20) * result.yearsSmoking;
  const bpStatus = getBPCategory(result.bloodPressureSystolic, result.bloodPressureDiastolic);
  const hrStatus = getHRCategory(result.heartRate);

  const baselineDelta = baseline?.healthScore != null && !isBaseline && result.healthScore != null ? result.healthScore - baseline.healthScore : null;

  const handleDownload = () => {
    window.print();
  };

  return (
    <AppShell active="reports"><div className="bf-page">
      {/* Print styles injected inline */}
      <style>{`
        @media print {
          header, .no-print { display: none !important; }
          .print-area { padding: 0 !important; }
          body { background: white !important; }
        }
      `}</style>

      {/* Header */}

      <div className="max-w-5xl mx-auto px-4 py-12 print-area" ref={printRef}>
        {/* Report header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {isBaseline ? (
                <Badge className="bg-blue-600 text-white">Baseline Report</Badge>
              ) : (
                <Badge variant="outline" className="border-green-500 text-green-700">Follow-up Report</Badge>
              )}
            </div>
            <h2 className="text-4xl mb-1">Personal Health Report</h2>
            <p className="text-gray-500">
              <User className="size-4 inline mr-1" />{user?.name} ·{' '}
              <Calendar className="size-4 inline mr-1" />
              {format(new Date(result.timestamp), 'MMMM d, yyyy')}
            </p>
            {allAssessments.length > 1 && (
              <p className="text-sm text-gray-400 mt-1">{allAssessments.length} total assessments on record</p>
            )}
          </div>
          <div className="flex-shrink-0">
            <div className={`w-28 h-28 rounded-2xl border-2 flex flex-col items-center justify-center ${
              result.healthScore != null ? getHealthImpactTone(result.healthScore).bg : 'bg-slate-50 border-slate-200'
            }`}>
              <div className={`text-4xl font-bold ${result.healthScore != null ? getHealthImpactTone(result.healthScore).text : 'text-slate-500'}`}>{result.healthScore ?? '—'}</div>
              <div className="text-xs text-gray-500">/ 100</div>
              <div className={`text-sm font-semibold ${result.healthScore != null ? getHealthImpactTone(result.healthScore).text : 'text-slate-500'}`}>{result.healthScore != null ? getHealthImpactBand(result.healthScore) : 'ML result pending'}</div>
            </div>
          </div>
        </div>

        {/* Personalized Health Score */}
        <Card className="mb-6 border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className={`size-6 ${result.healthScore != null ? getHealthImpactTone(result.healthScore).text : 'text-slate-400'}`} />
              Personalized Health Score
              {baselineDelta !== null && (
                <span className={`ml-auto text-base font-medium flex items-center gap-1 ${baselineDelta < 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {baselineDelta < 0 ? <TrendingDown className="size-4" /> : <TrendingUp className="size-4" />}
                  {baselineDelta > 0 ? '+' : ''}{baselineDelta} points since baseline
                </span>
              )}
            </CardTitle>
            <CardDescription>
              {result.healthScore != null ? `Estimated Health Impact Score: ${result.healthScore}/100. This project-defined score is supplied by the Gradient Boosting model.` : 'The ML-generated Health Impact Score will appear here after the assessment is processed by the Flask model.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative h-5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${result.healthScore != null ? getHealthImpactTone(result.healthScore).bar : 'bg-slate-200'}`}
                style={{ width: `${result.healthScore ?? 0}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400">
              <span>0 — Low impact</span>
              <span>20 — Mild</span>
              <span>40 — Moderate</span>
              <span>60 — High</span>
              <span>80+ — Very high</span>
            </div>

            {isBaseline && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                This is your <strong>baseline score</strong>. Every future assessment will be compared against it to show your progress.
              </div>
            )}

            {baselineDelta !== null && baseline && (
              <div className={`p-3 rounded-lg border text-sm ${baselineDelta < 0 ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                {baselineDelta < 0
                  ? `Your estimated impact score is ${Math.abs(baselineDelta)} points lower than your baseline of ${baseline.healthScore}, which is a lower-impact direction.`
                  : `Your estimated impact score is ${baselineDelta} points higher than your baseline of ${baseline.healthScore}. Review the contributing measurements and consider discussing persistent changes with a healthcare professional.`}
              </div>
            )}

            <Alert>
              <AlertTriangle className="size-4" />
              <AlertDescription className="text-sm">
                This is an educational awareness tool. Please consult a healthcare professional for medical advice.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Cardiovascular Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="size-5" /> Cardiovascular Metrics
              </CardTitle>
              {baseline && !isBaseline && (
                <CardDescription>With changes vs your baseline</CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm">Age / Sex</span>
                <span className="font-semibold text-sm">{result.age} / {result.sex.charAt(0).toUpperCase() + result.sex.slice(1)}</span>
              </div>

              <div className={`p-3 rounded border ${bpStatus.bg}`}>
                <div className="flex justify-between items-start">
                  <span className="text-sm">Blood Pressure</span>
                  <div className="text-right">
                    <div className="font-semibold text-sm">{result.bloodPressureSystolic}/{result.bloodPressureDiastolic} mmHg</div>
                    <div className={`text-xs ${bpStatus.color}`}>{bpStatus.label}</div>
                    {baseline && !isBaseline && (
                      <DeltaBadge current={result.bloodPressureSystolic} baseline={baseline.bloodPressureSystolic} lowerIsBetter />
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-gray-50 rounded">
                <div className="flex justify-between items-start">
                  <span className="text-sm">Heart Rate</span>
                  <div className="text-right">
                    <div className="font-semibold text-sm">{result.heartRate} bpm</div>
                    <div className={`text-xs ${hrStatus.color}`}>{hrStatus.label}</div>
                    {baseline && !isBaseline && (
                      <DeltaBadge current={result.heartRate} baseline={baseline.heartRate} lowerIsBetter />
                    )}
                  </div>
                </div>
              </div>

              {(result.bloodPressureSystolic >= 130 || result.bloodPressureDiastolic >= 80 || result.heartRate > 100) && (
                <Alert variant="destructive">
                  <AlertTriangle className="size-4" />
                  <AlertDescription className="text-xs">
                    Your vital signs need attention. Smoking significantly worsens cardiovascular health — please consult a doctor.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Smoking Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cigarette className="size-5" /> Smoking Statistics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm">Cigarettes per day</span>
                <div className="text-right">
                  <div className="font-semibold text-sm">{result.cigarettesPerDay}</div>
                  {baseline && !isBaseline && (
                    <DeltaBadge current={result.cigarettesPerDay} baseline={baseline.cigarettesPerDay} lowerIsBetter />
                  )}
                </div>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm">Years smoking</span>
                <span className="font-semibold text-sm">{result.yearsSmoking} yrs</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-50 border border-red-200 rounded">
                <span className="text-sm">Pack-years</span>
                <span className="font-semibold text-sm text-red-600">{packYears.toFixed(1)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm">Quit attempts</span>
                <span className="font-semibold text-sm">{result.previousQuitAttempts}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm">Motivation</span>
                <div className="text-right">
                  <div className="font-semibold text-sm">{result.motivationLevel}/10</div>
                  {baseline && !isBaseline && (
                    <DeltaBadge current={result.motivationLevel} baseline={baseline.motivationLevel} />
                  )}
                </div>
              </div>
              {packYears > 20 && (
                <Alert variant="destructive">
                  <AlertTriangle className="size-4" />
                  <AlertDescription className="text-xs">Pack-years over 20 significantly increase cancer and heart disease risk. Quitting now still greatly improves outcomes.</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Financial Impact */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="size-5" /> Financial Impact
            </CardTitle>
            <CardDescription>The real cost of smoking</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { label: 'Daily Cost', value: `$${(result.cigarettesPerDay * 0.5).toFixed(2)}` },
                { label: 'Yearly Cost', value: `$${(result.cigarettesPerDay * 0.5 * 365).toFixed(0)}` },
                { label: 'Total Spent', value: `$${(result.cigarettesPerDay * 0.5 * 365 * result.yearsSmoking).toLocaleString()}` },
              ].map(({ label, value }) => (
                <div key={label} className="p-4 bg-gray-50 rounded-lg text-center">
                  <div className="text-xs text-gray-500 mb-1">{label}</div>
                  <div className="text-2xl font-bold text-red-600">{value}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-center text-sm text-green-800">
              If you quit today, you could save <strong>${(result.cigarettesPerDay * 0.5 * 365).toFixed(0)}</strong> per year.
            </div>
          </CardContent>
        </Card>

        {/* Smoking & Cardiovascular Impact */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>How Smoking Affects Your Heart & Vessels</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { title: 'Increased Heart Rate', body: 'Nicotine makes your heart beat faster, adding strain to your cardiovascular system every time you smoke.' },
              { title: 'Elevated Blood Pressure', body: 'Smoking narrows blood vessels and raises blood pressure, increasing stroke and heart attack risk.' },
              { title: 'Reduced Oxygen Delivery', body: 'Carbon monoxide from cigarettes binds to hemoglobin, reducing blood oxygen — forcing your heart to work harder.' },
            ].map(({ title, body }) => (
              <div key={title} className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                <AlertTriangle className="size-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold mb-1 text-sm">{title}</div>
                  <p className="text-sm text-gray-700">{body}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recovery Timeline */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="size-5" /> Recovery Timeline
            </CardTitle>
            <CardDescription>What happens to your body when you quit</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { time: '20 min', text: 'Heart rate and blood pressure begin to drop', green: false },
                { time: '12 hrs', text: 'Carbon monoxide level in blood returns to normal', green: false },
                { time: '2–12 wks', text: 'Circulation improves and lung function increases', green: false },
                { time: '1–9 mo', text: 'Coughing and shortness of breath decrease', green: false },
                { time: '1 year', text: 'Heart disease risk cut in half', green: true },
                { time: '5 years', text: 'Stroke risk drops to non-smoker level', green: true },
                { time: '10 years', text: 'Lung cancer death rate halved vs smokers', green: true },
                { time: '15 years', text: 'Heart disease risk same as a non-smoker', green: true },
              ].map(({ time, text, green }) => (
                <div key={time} className={`flex gap-4 p-3 rounded-lg ${green ? 'bg-green-50 border border-green-200' : 'bg-blue-50'}`}>
                  <div className={`font-semibold text-sm min-w-20 ${green ? 'text-green-600' : 'text-blue-600'}`}>{time}</div>
                  <div className="text-sm">{text}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="flex flex-wrap gap-4 justify-center no-print">
          <Button size="lg" onClick={() => navigate('/suggestions')} className="gap-2">
            Personalized Suggestions <ArrowRight className="size-4" />
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate('/assessment')} className="gap-2">
            <ClipboardList className="size-4" /> New Assessment
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate('/history')} className="gap-2">
            <BarChart2 className="size-4" /> View History
          </Button>
          <Button size="lg" variant="outline" onClick={handleDownload} className="gap-2">
            <Download className="size-4" /> Download PDF
          </Button>
        </div>
      </div>
      </div>
    </AppShell>
  );
}
