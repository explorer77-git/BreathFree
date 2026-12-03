import React, { useEffect, useMemo } from 'react';

import { useNavigate } from 'react-router';

import { useAuth, Assessment } from '../contexts/AuthContext';

import { Button } from '../components/ui/button';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';

import { Progress } from '../components/ui/progress';

import { Badge } from '../components/ui/badge';

import {

  Heart, Activity, TrendingUp, TrendingDown, Minus, ClipboardList,

  User, Calendar, BarChart2, ArrowRight, Download, Cigarette, LogOut,

} from 'lucide-react';

import {

  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,

} from 'recharts';

import { format } from 'date-fns';



import { AppShell } from '../components/AppShell';



import { getHealthImpactBand, getHealthImpactTone } from '../lib/healthScore';



function TrendIcon({ delta }: { delta: number }) {

  if (delta < -2) return <TrendingDown className="size-4 text-green-600" />;

  if (delta > 2) return <TrendingUp className="size-4 text-red-600" />;

  return <Minus className="size-4 text-gray-400" />;

}



function MetricDelta({ label, current, baseline, unit, lowerIsBetter = false }: {

  label: string; current: number; baseline: number; unit: string; lowerIsBetter?: boolean;

}) {

  const delta = current - baseline;

  const improved = lowerIsBetter ? delta < 0 : delta > 0;

  const neutral = Math.abs(delta) < 1;

  return (

    <div className="flex items-center justify-between py-2 border-b last:border-0">

      <span className="text-sm text-gray-600">{label}</span>

      <div className="flex items-center gap-2">

        <span className="font-semibold text-sm">{current}{unit}</span>

        {!neutral && (

          <span className={`text-xs font-medium ${improved ? 'text-green-600' : 'text-red-600'}`}>

            {delta > 0 ? '+' : ''}{delta.toFixed(0)}{unit}

          </span>

        )}

        {neutral && <span className="text-xs text-gray-400">—</span>}

      </div>

    </div>

  );

}



export function Dashboard() {

  const navigate = useNavigate();

  const {

    user,

    logout,

    getAllAssessments,

    getLatestAssessment,

    getBaselineAssessment,

  } = useAuth();



  const assessments = getAllAssessments();

  const latest = getLatestAssessment();

  const baseline = getBaselineAssessment();

  const hasData = assessments.length > 0;



  const chartData = useMemo(

    () =>

      assessments.map((a) => ({

        date: format(new Date(a.timestamp), 'MMM d'),

        score: a.healthScore ?? undefined,

        hr: a.heartRate,

        bp: a.bloodPressureSystolic,

        cpd: a.cigarettesPerDay,

      })),

    [assessments],

  );



  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
    }
  }, [user, navigate]);

  if (!user) return null;



  const scoreDelta = latest?.healthScore != null && baseline?.healthScore != null ? latest.healthScore - baseline.healthScore : null;

  const dateJoined = user.dateJoined

    ? format(new Date(user.dateJoined), 'MMM d, yyyy')

    : 'N/A';



  return (

    <AppShell active="dashboard"><div className="bf-page">

      {/* Header */}



      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">



        {/* Welcome banner */}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

          <div>

            <h2 className="text-3xl">Welcome back, {user.name.split(' ')[0]}</h2>

            <p className="text-gray-500 mt-1">

              {hasData

                ? `You have ${assessments.length} assessment${assessments.length > 1 ? 's' : ''} on record`

                : 'Start with your baseline assessment to begin tracking'}

            </p>

          </div>

          <div className="flex gap-3">

            <Button onClick={() => navigate('/assessment')} className="gap-2">

              <ClipboardList className="size-4" /> New Assessment

            </Button>

            {hasData && (

              <Button onClick={() => navigate('/report')} variant="outline" className="gap-2">

                <Download className="size-4" /> Latest Report

              </Button>

            )}

          </div>

        </div>



        {/* No-data prompt */}

        {!hasData && (

          <Card className="border-2 border-blue-200 bg-blue-50">

            <CardContent className="p-8 text-center space-y-4">

              <Activity className="size-12 text-blue-600 mx-auto" />

              <h3 className="text-xl font-semibold">Take Your Baseline Assessment</h3>

              <p className="text-gray-600 max-w-md mx-auto">

                Your baseline is the starting point for all future comparisons. Complete it now to unlock

                your personalized Health Impact Score and trend analysis once the ML model is connected.

              </p>

              <Button size="lg" onClick={() => navigate('/assessment')}>

                Start Baseline Assessment <ArrowRight className="size-4 ml-2" />

              </Button>

            </CardContent>

          </Card>

        )}



        {hasData && latest && baseline && (

          <>

            {/* Top KPI row */}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              {/* Health Score */}

              <Card className={`border ${latest.healthScore != null ? getHealthImpactTone(latest.healthScore).bg : 'bg-slate-50 border-slate-200'}`}>

                <CardContent className="p-5">

                  <div className="flex items-center gap-2 mb-2">

                    <Activity className="size-4 text-gray-500" />

                    <span className="text-xs text-gray-500 uppercase tracking-wide">Health Score</span>

                  </div>

                  <div className={`text-4xl font-bold ${latest.healthScore != null ? getHealthImpactTone(latest.healthScore).text : 'text-slate-500'}`}>

                    {latest.healthScore ?? '—'}

                  </div>

                  <div className="flex items-center gap-1 mt-1">

                    <span className={`text-sm font-medium ${latest.healthScore != null ? getHealthImpactTone(latest.healthScore).text : 'text-slate-500'}`}>

                      {latest.healthScore != null ? getHealthImpactBand(latest.healthScore) : 'Pending ML result'}

                    </span>

                    {scoreDelta !== null && <>

                      <TrendIcon delta={scoreDelta} />

                      <span className={`text-xs ${scoreDelta < 0 ? 'text-green-600' : scoreDelta > 0 ? 'text-red-600' : 'text-slate-400'}`}>

                        {scoreDelta > 0 ? '+' : ''}{scoreDelta} vs baseline

                      </span>

                    </>}

                  </div>

                </CardContent>

              </Card>



              {/* Cigarettes per day */}

              <Card>

                <CardContent className="p-5">

                  <div className="flex items-center gap-2 mb-2">

                    <Cigarette className="size-4 text-gray-500" />

                    <span className="text-xs text-gray-500 uppercase tracking-wide">Cigs / Day</span>

                  </div>

                  <div className="text-4xl font-bold text-gray-800">{latest.cigarettesPerDay}</div>

                  {latest.cigarettesPerDay < baseline.cigarettesPerDay && (

                    <div className="flex items-center gap-1 mt-1">

                      <TrendingDown className="size-3 text-green-600" />

                      <span className="text-xs text-green-600">

                        Down {baseline.cigarettesPerDay - latest.cigarettesPerDay} from baseline

                      </span>

                    </div>

                  )}

                  {latest.cigarettesPerDay >= baseline.cigarettesPerDay && (

                    <div className="text-xs text-gray-400 mt-1">Baseline: {baseline.cigarettesPerDay}/day</div>

                  )}

                </CardContent>

              </Card>



              {/* Heart Rate */}

              <Card>

                <CardContent className="p-5">

                  <div className="flex items-center gap-2 mb-2">

                    <Heart className="size-4 text-gray-500" />

                    <span className="text-xs text-gray-500 uppercase tracking-wide">Heart Rate</span>

                  </div>

                  <div className="text-4xl font-bold text-gray-800">{latest.heartRate}</div>

                  <div className="text-xs text-gray-400 mt-1">bpm · Baseline: {baseline.heartRate}</div>

                </CardContent>

              </Card>



              {/* Blood Pressure */}

              <Card>

                <CardContent className="p-5">

                  <div className="flex items-center gap-2 mb-2">

                    <BarChart2 className="size-4 text-gray-500" />

                    <span className="text-xs text-gray-500 uppercase tracking-wide">Blood Pressure</span>

                  </div>

                  <div className="text-3xl font-bold text-gray-800">

                    {latest.bloodPressureSystolic}/{latest.bloodPressureDiastolic}

                  </div>

                  <div className="text-xs text-gray-400 mt-1">

                    mmHg · Baseline: {baseline.bloodPressureSystolic}/{baseline.bloodPressureDiastolic}

                  </div>

                </CardContent>

              </Card>

            </div>



            {/* Health Score Trend Chart */}

            {assessments.filter((a) => a.healthScore != null).length > 1 && (

              <Card>

                <CardHeader>

                  <CardTitle className="flex items-center gap-2">

                    <TrendingUp className="size-5 text-blue-600" />

                    Health Score Trend

                  </CardTitle>

                  <CardDescription>Your estimated Health Impact Score over time · lower values indicate lower estimated impact</CardDescription>

                </CardHeader>

                <CardContent>

                  <ResponsiveContainer width="100%" height={220}>

                    <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>

                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />

                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />

                      <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />

                      <Tooltip

                        contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}

                        formatter={(v: number) => [`${v}/100`, 'Health Score']}

                      />

                      {baseline.healthScore != null && <ReferenceLine y={baseline.healthScore} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: 'Baseline', fontSize: 11, fill: '#94a3b8' }} />}

                      <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: '#2563eb' }} activeDot={{ r: 6 }} />

                    </LineChart>

                  </ResponsiveContainer>

                </CardContent>

              </Card>

            )}



            {/* Two-column: Baseline comparison + User profile */}

            <div className="grid md:grid-cols-2 gap-6">

              {/* Baseline Comparison */}

              <Card>

                <CardHeader>

                  <CardTitle className="flex items-center gap-2">

                    <BarChart2 className="size-5 text-blue-600" />

                    vs. Your Baseline

                  </CardTitle>

                  <CardDescription>

                    Baseline taken {format(new Date(baseline.timestamp), 'MMM d, yyyy')}

                  </CardDescription>

                </CardHeader>

                <CardContent className="space-y-1">

                  {latest.healthScore != null && baseline.healthScore != null && <MetricDelta label="Health Impact Score" current={latest.healthScore} baseline={baseline.healthScore} unit="/100" lowerIsBetter />}

                  <MetricDelta label="Cigarettes/day" current={latest.cigarettesPerDay} baseline={baseline.cigarettesPerDay} unit="" lowerIsBetter />

                  <MetricDelta label="Heart Rate" current={latest.heartRate} baseline={baseline.heartRate} unit=" bpm" lowerIsBetter />

                  <MetricDelta label="Systolic BP" current={latest.bloodPressureSystolic} baseline={baseline.bloodPressureSystolic} unit=" mmHg" lowerIsBetter />

                  <MetricDelta label="Diastolic BP" current={latest.bloodPressureDiastolic} baseline={baseline.bloodPressureDiastolic} unit=" mmHg" lowerIsBetter />

                  <MetricDelta label="Motivation" current={latest.motivationLevel} baseline={baseline.motivationLevel} unit="/10" />

                </CardContent>

              </Card>



              {/* User Profile card */}

              <Card>

                <CardHeader>

                  <CardTitle className="flex items-center gap-2">

                    <User className="size-5 text-blue-600" />

                    Your Profile

                  </CardTitle>

                </CardHeader>

                <CardContent className="space-y-4">

                  <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">

                    <div className="size-12 rounded-full bg-blue-600 flex items-center justify-center text-white text-xl font-bold">

                      {user.name.charAt(0).toUpperCase()}

                    </div>

                    <div>

                      <div className="font-semibold">{user.name}</div>

                      <div className="text-sm text-gray-500">{user.email}</div>

                    </div>

                  </div>



                  <div className="space-y-2 text-sm">

                    <div className="flex justify-between py-2 border-b">

                      <span className="text-gray-500 flex items-center gap-1"><Calendar className="size-3" /> Member since</span>

                      <span className="font-medium">{dateJoined}</span>

                    </div>

                    <div className="flex justify-between py-2 border-b">

                      <span className="text-gray-500">Assessments completed</span>

                      <span className="font-medium">{assessments.length}</span>

                    </div>

                    <div className="flex justify-between py-2 border-b">

                      <span className="text-gray-500">Age</span>

                      <span className="font-medium">{latest.age} yrs · {latest.sex.charAt(0).toUpperCase() + latest.sex.slice(1)}</span>

                    </div>

                    <div className="flex justify-between py-2 border-b">

                      <span className="text-gray-500">Years smoking</span>

                      <span className="font-medium">{latest.yearsSmoking} yrs</span>

                    </div>

                    <div className="flex justify-between py-2">

                      <span className="text-gray-500">Quit attempts</span>

                      <Badge variant="secondary">{latest.previousQuitAttempts}</Badge>

                    </div>

                  </div>



                  <Button variant="outline" className="w-full" onClick={() => navigate('/history')}>

                    View Full History <ArrowRight className="size-4 ml-2" />

                  </Button>

                </CardContent>

              </Card>

            </div>



            {/* Recent Assessments */}

            <Card>

              <CardHeader>

                <div className="flex items-center justify-between">

                  <CardTitle className="flex items-center gap-2">

                    <ClipboardList className="size-5 text-blue-600" />

                    Recent Assessments

                  </CardTitle>

                  <Button variant="ghost" size="sm" onClick={() => navigate('/history')}>

                    View all <ArrowRight className="size-4 ml-1" />

                  </Button>

                </div>

              </CardHeader>

              <CardContent>

                <div className="space-y-3">

                  {[...assessments].reverse().slice(0, 4).map((a) => (

                    <div key={a.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">

                      <div className="flex items-center gap-3">

                        <div className={`size-10 rounded-full flex items-center justify-center text-sm font-bold ${a.healthScore != null ? `${getHealthImpactTone(a.healthScore).bg} ${getHealthImpactTone(a.healthScore).text}` : 'bg-slate-50 border-slate-200 text-slate-400'} border`}>

                          {a.healthScore ?? '—'}

                        </div>

                        <div>

                          <div className="font-medium text-sm">

                            {a.isBaseline && <Badge variant="outline" className="mr-2 text-xs">Baseline</Badge>}

                            {format(new Date(a.timestamp), 'MMMM d, yyyy')}

                          </div>

                          <div className="text-xs text-gray-500">

                            {a.cigarettesPerDay} cigs/day · HR {a.heartRate} · BP {a.bloodPressureSystolic}/{a.bloodPressureDiastolic}

                          </div>

                        </div>

                      </div>

                      <div className="flex items-center gap-2">

                        <span className={`text-sm font-medium ${a.healthScore != null ? getHealthImpactTone(a.healthScore).text : 'text-slate-400'}`}>{a.healthScore != null ? getHealthImpactBand(a.healthScore) : 'ML pending'}</span>

                      </div>

                    </div>

                  ))}

                </div>

              </CardContent>

            </Card>



            {/* Quick actions */}

            <div className="grid md:grid-cols-3 gap-4">

              <Button size="lg" onClick={() => navigate('/assessment')} className="h-14 gap-2">

                <ClipboardList className="size-5" /> New Assessment

              </Button>

              <Button size="lg" variant="outline" onClick={() => navigate('/report')} className="h-14 gap-2">

                <Download className="size-5" /> View & Download Report

              </Button>

              <Button size="lg" variant="outline" onClick={() => navigate('/suggestions')} className="h-14 gap-2">

                <TrendingUp className="size-5" /> Personalized Suggestions

              </Button>

            </div>

          </>

        )}

      </div>



      <footer className="bg-gray-900 text-white py-6 mt-16">

        <div className="max-w-7xl mx-auto px-4 text-center">

          <p className="text-gray-400 text-sm">

            © 2026 BreathFree · Health awareness tool only · Consult a healthcare professional for medical advice

          </p>

        </div>

      </footer>

      </div>

    </AppShell>

  );

}
