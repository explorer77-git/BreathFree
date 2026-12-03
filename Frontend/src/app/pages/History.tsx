import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useAuth, Assessment } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Heart, ArrowLeft, Trash2, TrendingUp, Activity, Cigarette, BarChart2,
  Calendar, ClipboardList,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';
import { format } from 'date-fns';

import { AppShell } from '../components/AppShell';

import { getHealthImpactBand, getHealthImpactTone } from '../lib/healthScore';

function getBPCategory(sys: number, dia: number) {
  if (sys < 120 && dia < 80) return { label: 'Normal', color: 'text-green-600' };
  if (sys < 130 && dia < 80) return { label: 'Elevated', color: 'text-yellow-600' };
  if ((sys >= 130 && sys < 140) || (dia >= 80 && dia < 90)) return { label: 'Stage 1 HTN', color: 'text-orange-600' };
  return { label: 'Stage 2 HTN', color: 'text-red-600' };
}

export function History() {
  const navigate = useNavigate();
  const { user, getAllAssessments, getBaselineAssessment, deleteAssessment } = useAuth();
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  if (!user) {
    navigate('/login');
    return null;
  }

  const assessments = getAllAssessments();
  const baseline = getBaselineAssessment();

  const chartData = useMemo(
    () =>
      assessments.map((a) => ({
        date: format(new Date(a.timestamp), 'MMM d'),
        score: a.healthScore ?? undefined,
        hr: a.heartRate,
        sys: a.bloodPressureSystolic,
        dia: a.bloodPressureDiastolic,
        cpd: a.cigarettesPerDay,
        motivation: a.motivationLevel * 10,
      })),
    [assessments],
  );

  const handleDelete = (id: string) => {
    deleteAssessment(id);
    setConfirmDelete(null);
  };

  if (assessments.length === 0) {
    return (
      <AppShell active="history"><div className="bf-page">
        <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
          <ClipboardList className="size-16 text-blue-300 mx-auto" />
          <h2 className="text-2xl">No assessments yet</h2>
          <p className="text-gray-500">Complete your baseline assessment to start tracking your health journey.</p>
          <Button onClick={() => navigate('/assessment')}>Take Baseline Assessment</Button>
        </div>
      </div>
    </AppShell>
    );
  }

  return (
    <AppShell active="history"><div className="bf-page">
      {/* Header */}

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl">Assessment History</h2>
            <p className="text-gray-500 mt-1">{assessments.length} assessments · {user.name}</p>
          </div>
          <Button onClick={() => navigate('/assessment')} className="gap-2">
            <ClipboardList className="size-4" /> New Assessment
          </Button>
        </div>

        <Tabs defaultValue="timeline">
          <TabsList className="grid w-full grid-cols-3 max-w-lg">
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="charts">Charts</TabsTrigger>
            <TabsTrigger value="compare">Comparison</TabsTrigger>
          </TabsList>

          {/* Timeline */}
          <TabsContent value="timeline" className="space-y-4 mt-6">
            {[...assessments].reverse().map((a, idx) => {
              const bpCat = getBPCategory(a.bloodPressureSystolic, a.bloodPressureDiastolic);
              const baselineDelta = baseline?.healthScore != null && !a.isBaseline && a.healthScore != null ? a.healthScore - baseline.healthScore : null;

              return (
                <Card key={a.id} className={`border ${a.isBaseline ? 'border-blue-300 bg-blue-50/30' : ''}`}>
                  <CardContent className="p-5">
                    <div className="flex flex-col md:flex-row md:items-start gap-4">
                      {/* Score circle */}
                      <div className={`size-16 rounded-full border-2 flex-shrink-0 flex flex-col items-center justify-center ${a.healthScore != null ? `${getHealthImpactTone(a.healthScore).bg} ${getHealthImpactTone(a.healthScore).text}` : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                        <span className="text-xl font-bold">{a.healthScore ?? '—'}</span>
                        <span className="text-xs">/100</span>
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="font-semibold">
                            {format(new Date(a.timestamp), 'MMMM d, yyyy')}
                          </span>
                          {a.isBaseline && <Badge className="bg-blue-600 text-white text-xs">Baseline</Badge>}
                          <Badge variant="outline" className={`text-xs ${a.healthScore != null ? getHealthImpactTone(a.healthScore).text : 'text-slate-400'}`}>
                            {a.healthScore != null ? getHealthImpactBand(a.healthScore) : 'ML pending'}
                          </Badge>
                          {baselineDelta !== null && (
                            <span className={`text-xs font-medium ${baselineDelta >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {baselineDelta > 0 ? '+' : ''}{baselineDelta} vs baseline
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div className="bg-white rounded p-2 border">
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                              <Cigarette className="size-3" /> Cigarettes/day
                            </div>
                            <div className="font-semibold">{a.cigarettesPerDay}</div>
                          </div>
                          <div className="bg-white rounded p-2 border">
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                              <Heart className="size-3" /> Heart Rate
                            </div>
                            <div className="font-semibold">{a.heartRate} bpm</div>
                          </div>
                          <div className="bg-white rounded p-2 border">
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                              <BarChart2 className="size-3" /> Blood Pressure
                            </div>
                            <div className="font-semibold">{a.bloodPressureSystolic}/{a.bloodPressureDiastolic}</div>
                            <div className={`text-xs ${bpCat.color}`}>{bpCat.label}</div>
                          </div>
                          <div className="bg-white rounded p-2 border">
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                              <Activity className="size-3" /> Motivation
                            </div>
                            <div className="font-semibold">{a.motivationLevel}/10</div>
                          </div>
                        </div>

                        {a.notes && (
                          <p className="text-xs text-gray-500 mt-2 italic">"{a.notes}"</p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2">
                        {confirmDelete === a.id ? (
                          <div className="flex gap-2">
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(a.id)}>Confirm</Button>
                            <Button size="sm" variant="outline" onClick={() => setConfirmDelete(null)}>Cancel</Button>
                          </div>
                        ) : (
                          !a.isBaseline && (
                            <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700" onClick={() => setConfirmDelete(a.id)}>
                              <Trash2 className="size-4" />
                            </Button>
                          )
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>

          {/* Charts */}
          <TabsContent value="charts" className="space-y-6 mt-6">
            {assessments.length < 2 ? (
              <Card>
                <CardContent className="p-8 text-center text-gray-500">
                  <TrendingUp className="size-12 text-blue-200 mx-auto mb-3" />
                  <p>Complete at least 2 assessments to see trend charts.</p>
                </CardContent>
              </Card>
            ) : (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="size-5 text-blue-600" /> Health Score Over Time
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v: number) => [`${v}/100`, 'Score']} />
                        {baseline?.healthScore != null && <ReferenceLine y={baseline.healthScore} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: 'Baseline', fontSize: 10, fill: '#94a3b8' }} />}
                        <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: '#2563eb' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Cigarette className="size-5 text-orange-500" /> Cigarettes per Day
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                        <Line type="monotone" dataKey="cpd" stroke="#f97316" strokeWidth={2.5} dot={{ r: 4, fill: '#f97316' }} name="Cigs/day" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart2 className="size-5 text-purple-600" /> Cardiovascular Metrics
                    </CardTitle>
                    <CardDescription>Heart rate and blood pressure over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Line type="monotone" dataKey="sys" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} name="Systolic BP" />
                        <Line type="monotone" dataKey="dia" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} name="Diastolic BP" />
                        <Line type="monotone" dataKey="hr" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} name="Heart Rate" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* Comparison table */}
          <TabsContent value="compare" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="size-5 text-blue-600" /> Side-by-Side Comparison
                </CardTitle>
                <CardDescription>All assessments vs your baseline</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 pr-4 font-medium text-gray-500">Date</th>
                        <th className="text-right py-2 px-2 font-medium text-gray-500">Score</th>
                        <th className="text-right py-2 px-2 font-medium text-gray-500">Cigs/day</th>
                        <th className="text-right py-2 px-2 font-medium text-gray-500">HR (bpm)</th>
                        <th className="text-right py-2 px-2 font-medium text-gray-500">BP (mmHg)</th>
                        <th className="text-right py-2 px-2 font-medium text-gray-500">Motivation</th>
                        <th className="text-right py-2 pl-2 font-medium text-gray-500">vs Baseline</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assessments.map((a) => {
                        const delta = baseline?.healthScore != null && !a.isBaseline && a.healthScore != null ? a.healthScore - baseline.healthScore : null;
                        return (
                          <tr key={a.id} className={`border-b last:border-0 ${a.isBaseline ? 'bg-blue-50' : ''}`}>
                            <td className="py-2 pr-4">
                              <div>{format(new Date(a.timestamp), 'MMM d, yyyy')}</div>
                              {a.isBaseline && <Badge className="text-xs bg-blue-600 text-white mt-0.5">Baseline</Badge>}
                            </td>
                            <td className={`text-right py-2 px-2 font-bold ${a.healthScore != null ? getHealthImpactTone(a.healthScore).text : 'text-slate-400'}`}>{a.healthScore ?? '—'}</td>
                            <td className="text-right py-2 px-2">{a.cigarettesPerDay}</td>
                            <td className="text-right py-2 px-2">{a.heartRate}</td>
                            <td className="text-right py-2 px-2">{a.bloodPressureSystolic}/{a.bloodPressureDiastolic}</td>
                            <td className="text-right py-2 px-2">{a.motivationLevel}/10</td>
                            <td className="text-right py-2 pl-2">
                              {delta !== null ? (
                                <span className={`font-medium ${delta >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {delta > 0 ? '+' : ''}{delta}
                                </span>
                              ) : <span className="text-gray-400">—</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </AppShell>
  );
}
