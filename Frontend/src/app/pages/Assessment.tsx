import React, { useEffect, useMemo, useState } from 'react';

import { useLocation, useNavigate } from 'react-router';

import { useAuth } from '../contexts/AuthContext';

import { Button } from '../components/ui/button';

import { Input } from '../components/ui/input';

import { Label } from '../components/ui/label';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

import { Badge } from '../components/ui/badge';

import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Cigarette, HeartPulse, Info, Lightbulb, FlaskConical, Activity, UserRound, Wind } from 'lucide-react';

import { Alert, AlertDescription } from '../components/ui/alert';

import { format } from 'date-fns';

import { AppShell } from '../components/AppShell';



const steps = [

  { title: 'Personal', subtitle: 'Basic profile', icon: UserRound },

  { title: 'Smoking', subtitle: 'Exposure profile', icon: Cigarette },

  { title: 'Live Monitoring', subtitle: 'Device readings', icon: Activity },

  { title: 'Cardiovascular', subtitle: 'Heart & BP', icon: HeartPulse },

  { title: 'Respiratory', subtitle: 'Lung function', icon: Wind },

  { title: 'Laboratory', subtitle: 'Cholesterol', icon: FlaskConical },

  { title: 'Review', subtitle: 'Check & submit', icon: CheckCircle2 },

];



export function Assessment() {

  const navigate = useNavigate();
  const location = useLocation();
  const { user, saveAssessment, getBaselineAssessment, getLatestAssessment } = useAuth();

  const returnState = location.state as {
    resumeStep?: number;
    formData?: Record<string, string | number>;
  } | null;

  const [step, setStep] = useState(() => {
    const requestedStep = returnState?.resumeStep;
    return typeof requestedStep === 'number' && requestedStep >= 1 && requestedStep <= 7
      ? requestedStep
      : 1;
  });

  const [formData, setFormData] = useState({
    age: '', sex: '', heightCm: '', weightKg: '',
    smokingStatus: '', cigarettesPerDay: '', smokingStartAge: '', yearsSmoking: '',
    previousQuitAttempts: '', motivationLevel: 5,
    heartRate: '', bloodPressureSystolic: '', bloodPressureDiastolic: '',
    fev1Ml: '', fvcMl: '', fev1Fvc: '', pefMlS: '',
    totalCholesterol: '', spo2: '', notes: '', deviceReadingSource: '',
    ...(returnState?.formData ?? {}),
  });

  const [error, setError] = useState('');



  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);



  const baseline = getBaselineAssessment();

  const latest = getLatestAssessment();

  const isFirstAssessment = !baseline;



  const bmi = useMemo(() => {

    const h = Number(formData.heightCm);

    const w = Number(formData.weightKg);

    if (!h || !w) return null;

    return w / ((h / 100) ** 2);

  }, [formData.heightCm, formData.weightKg]);

  if (!user) return null;

  const update = (key: string, value: string | number) => setFormData((prev) => ({ ...prev, [key]: value }));



  const validateCurrent = () => {

    setError('');

    if (step === 1) {

      if (!formData.age || !formData.sex || !formData.heightCm || !formData.weightKg) return setError('Please complete your age, sex, height and weight.'), false;

      const age = Number(formData.age), h = Number(formData.heightCm), w = Number(formData.weightKg);

      if (age < 18 || age > 120) return setError('Please enter a valid age (18–120).'), false;

      if (h < 100 || h > 230) return setError('Please enter a valid height (100–230 cm).'), false;

      if (w < 25 || w > 250) return setError('Please enter a valid weight (25–250 kg).'), false;

    }

    if (step === 2) {

      if (!formData.smokingStatus) return setError('Please select your current smoking status.'), false;

      if ((formData.smokingStatus === 'every_day' || formData.smokingStatus === 'some_days') && !formData.cigarettesPerDay) return setError('Please enter cigarettes per day.'), false;

      if (formData.cigarettesPerDay && (Number(formData.cigarettesPerDay) < 0 || Number(formData.cigarettesPerDay) > 100)) return setError('Cigarettes per day must be between 0 and 100.'), false;

      if (formData.smokingStartAge && Number(formData.smokingStartAge) > Number(formData.age)) return setError('Smoking start age cannot be greater than your current age.'), false;

    }

    // Live Monitoring is intentionally optional. It is a device-capture step,

    // while Cardiovascular is the point where valid HR/BP values are required.

    if (step === 4) {

      if (!formData.heartRate || !formData.bloodPressureSystolic || !formData.bloodPressureDiastolic) {

        return setError('Add heart rate and complete blood pressure readings. Use the device readings or enter them manually.'), false;

      }

      const hr = Number(formData.heartRate), sys = Number(formData.bloodPressureSystolic), dia = Number(formData.bloodPressureDiastolic);

      if (hr < 40 || hr > 200) return setError('Heart rate should be between 40 and 200 bpm.'), false;

      if (sys < 70 || sys > 250 || dia < 40 || dia > 150 || dia >= sys) return setError('Please enter valid blood pressure values.'), false;

    }

    if (step === 5) {

      const hasFev1 = Boolean(formData.fev1Ml);

      const hasFvc = Boolean(formData.fvcMl);

      if (hasFev1 !== hasFvc) return setError('Enter both FEV1 and FVC together, or leave both blank.'), false;

      if (hasFev1 && hasFvc && Number(formData.fev1Ml) > Number(formData.fvcMl)) return setError('FEV1 should not be greater than FVC.'), false;

      if (hasFev1 && hasFvc && (!formData.fev1Fvc || Number(formData.fev1Fvc) <= 0 || Number(formData.fev1Fvc) > 1.5)) return setError('FEV1/FVC could not be calculated from the supplied values.'), false;

      if (formData.pefMlS && (Number(formData.pefMlS) <= 0 || Number(formData.pefMlS) > 2000)) return setError('Please enter a realistic PEF value (0–2000 mL/s).'), false;

    }

    if (step === 6 && formData.totalCholesterol && (Number(formData.totalCholesterol) < 50 || Number(formData.totalCholesterol) > 500)) return setError('Please enter a realistic total cholesterol value (50–500 mg/dL).'), false;



    return true;

  };



  const next = () => { if (validateCurrent()) setStep((s) => Math.min(7, s + 1)); };

  const previous = () => { setError(''); setStep((s) => Math.max(1, s - 1)); };



  const submit = async () => {

    setError('');

    if (!validateCurrent()) return;

    try {

    const assessment = await saveAssessment({

      age: Number(formData.age), sex: formData.sex,

      heightCm: Number(formData.heightCm), weightKg: Number(formData.weightKg), bmi: bmi ?? undefined,

      heartRate: Number(formData.heartRate), bloodPressureSystolic: Number(formData.bloodPressureSystolic), bloodPressureDiastolic: Number(formData.bloodPressureDiastolic),

      cigarettesPerDay: Number(formData.cigarettesPerDay || 0), yearsSmoking: Number(formData.yearsSmoking || 0),

      smokingStatus: formData.smokingStatus, smokingStartAge: formData.smokingStartAge ? Number(formData.smokingStartAge) : undefined,

      previousQuitAttempts: Number(formData.previousQuitAttempts || 0), motivationLevel: formData.motivationLevel,

      fev1Ml: formData.fev1Ml ? Number(formData.fev1Ml) : undefined, fvcMl: formData.fvcMl ? Number(formData.fvcMl) : undefined,

      fev1Fvc: formData.fev1Fvc ? Number(formData.fev1Fvc) : undefined, pefMlS: formData.pefMlS ? Number(formData.pefMlS) : undefined,

      totalCholesterol: formData.totalCholesterol ? Number(formData.totalCholesterol) : undefined,

      spo2: formData.spo2 ? Number(formData.spo2) : undefined, notes: formData.notes || undefined,
      deviceReadingSource: formData.deviceReadingSource === 'ESP32' ? 'ESP32' : 'manual',

    });

    navigate('/report', { state: { assessmentId: assessment.id } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save assessment. Please try again.');
    }
  };



  const stepTitle = steps[step - 1];



  return (

    <AppShell active="assessment">

      <div className="bf-page">

        <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">

          <div className="mb-7">

            <div className="flex items-center gap-3 mb-2">

              <div className="size-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center"><stepTitle.icon className="size-5 text-blue-600" /></div>

              <div><p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Assessment</p><h1 className="text-2xl md:text-3xl font-semibold text-slate-900">{isFirstAssessment ? 'Your health baseline' : 'Update your health profile'}</h1></div>

            </div>

            <p className="text-sm text-slate-500 ml-[52px]">Build your assessment from personal data, smoking exposure, device readings, lung-function results and laboratory values.</p>

          </div>



          {!isFirstAssessment && latest && (

            <Card className="mb-6 border-blue-100 bg-blue-50/40 shadow-none">

              <CardContent className="p-4 flex items-start gap-3"><Info className="size-5 text-blue-600 mt-0.5" /><div className="min-w-0 flex-1"><div className="font-medium text-slate-800">Your last assessment — {format(new Date(latest.timestamp), 'MMMM d, yyyy')}</div><div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3 text-sm"><Metric label="Impact Score" value={latest.healthScore != null ? `${latest.healthScore}/100` : 'ML pending'} /><Metric label="Cigs/day" value={String(latest.cigarettesPerDay)} /><Metric label="Heart Rate" value={`${latest.heartRate} bpm`} /><Metric label="Blood Pressure" value={`${latest.bloodPressureSystolic}/${latest.bloodPressureDiastolic}`} /></div></div></CardContent>

            </Card>

          )}



          <div className="grid lg:grid-cols-[1fr_250px] gap-6 items-start">

            <main>

              <div className="bg-white border border-slate-200 rounded-xl px-4 py-4 mb-5 shadow-sm">

                <div className="flex items-center justify-between gap-4 mb-3"><span className="text-sm text-slate-500">Step {step} of 7</span><span className="text-sm font-medium text-slate-700">{Math.round((step / 7) * 100)}%</span></div>

                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${(step / 7) * 100}%` }} /></div>

                <div className="hidden md:flex justify-between mt-4">

                  {steps.map((s, i) => <button key={s.title} onClick={() => i + 1 <= step && setStep(i + 1)} className={`flex items-center gap-2 text-xs ${i + 1 === step ? 'text-blue-700 font-semibold' : i + 1 < step ? 'text-slate-500' : 'text-slate-400'}`}><span className={`size-7 rounded-full border flex items-center justify-center ${i + 1 === step ? 'bg-blue-600 border-blue-600 text-white' : i + 1 < step ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-200'}`}>{i + 1}</span>{s.title}</button>)}

                </div>

              </div>



              {error && <Alert variant="destructive" className="mb-5"><AlertCircle className="size-4" /><AlertDescription>{error}</AlertDescription></Alert>}



              <Card className="border-slate-200 shadow-sm">

                {step === 1 && <Personal data={formData} update={update} bmi={bmi} baseline={baseline} />}

                {step === 2 && <Smoking data={formData} update={update} baseline={baseline} />}

                {step === 3 && <Live data={formData} update={update} navigate={navigate} />}

                {step === 4 && <Cardiovascular data={formData} update={update} baseline={baseline} />}

                {step === 5 && <Respiratory data={formData} update={update} />}

                {step === 6 && <Laboratory data={formData} update={update} />}

                {step === 7 && <Review data={formData} bmi={bmi} />}

                <CardContent className="border-t border-slate-100 py-4 flex justify-between gap-3">

                  <Button type="button" variant="outline" onClick={previous} disabled={step === 1}><ArrowLeft className="size-4 mr-2" />Previous</Button>

                  {step < 7 ? <Button type="button" onClick={next}>Save & Continue <ArrowRight className="size-4 ml-2" /></Button> : <Button type="button" onClick={submit}>{isFirstAssessment ? 'Save Baseline & View Report' : 'Save Assessment & View Report'}</Button>}

                </CardContent>

              </Card>

            </main>



            <aside className="space-y-4 lg:sticky lg:top-6">

              <Card className="border-slate-200 shadow-sm"><CardHeader className="pb-3"><CardTitle className="text-base">Assessment progress</CardTitle><CardDescription>Complete each section to build your health profile.</CardDescription></CardHeader><CardContent className="pt-0 space-y-2">{steps.map((s, i) => <div key={s.title} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${i + 1 === step ? 'bg-blue-50 text-blue-700' : ''}`}><span className={`size-6 rounded-full flex items-center justify-center text-xs border ${i + 1 < step ? 'bg-blue-600 text-white border-blue-600' : i + 1 === step ? 'border-blue-300 text-blue-700' : 'border-slate-200 text-slate-400'}`}>{i + 1 < step ? '✓' : i + 1}</span><span className={i + 1 === step ? 'font-medium' : ''}>{s.title}</span></div>)}</CardContent></Card>

              <Card className="border-slate-200 shadow-sm bg-slate-50/60"><CardContent className="p-4"><div className="flex gap-3"><Lightbulb className="size-5 text-blue-600 shrink-0" /><div><p className="font-medium text-slate-800 text-sm">Why these inputs?</p><p className="text-xs leading-5 text-slate-500 mt-1">The assessment collects the measurements used by the BreathFree ML pipeline. Device readings and history are kept separate from the model inputs where appropriate.</p></div></div></CardContent></Card>

            </aside>

          </div>

        </div>

      </div>

    </AppShell>

  );

}





function Reading({ label, value, source }: { label: string; value: string; source: string }) {

  return <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">{label}</p><p className="text-xl font-semibold text-slate-900 mt-1">{value}</p><p className="text-xs text-slate-400 mt-1">{source}</p></div>;

}



function Metric({ label, value }: { label: string; value: string }) { return <div className="bg-white rounded-lg p-2.5 border border-blue-100"><div className="text-[11px] text-slate-500">{label}</div><div className="font-semibold text-slate-800">{value}</div></div>; }

function Field({ label, id, value, onChange, placeholder, type = 'number', min, max, hint, required = false }: any) { return <div className="space-y-1.5"><Label htmlFor={id}>{label}{required && ' *'}</Label><Input id={id} type={type} min={min} max={max} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} /><p className="text-xs text-slate-400">{hint || ' '}</p></div>; }



function Personal({ data, update, bmi, baseline }: any) { return <><CardHeader><CardTitle>Personal information</CardTitle><CardDescription>Basic measurements help personalize the assessment and calculate BMI.</CardDescription></CardHeader><CardContent className="space-y-6"><div className="grid md:grid-cols-2 gap-5"><Field label="Age" id="age" value={data.age} onChange={(v: string) => update('age', v)} placeholder="e.g., 38" min="18" max="120" required hint={baseline ? `Baseline age: ${baseline.age}` : 'Current age in years'} /><div className="space-y-1.5"><Label>Sex *</Label><Select value={data.sex} onValueChange={(v) => update('sex', v)}><SelectTrigger><SelectValue placeholder="Select sex" /></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem></SelectContent></Select><p className="text-xs text-slate-400">Used as a model feature; choose the option that matches your assessment.</p></div><Field label="Height (cm)" id="height" value={data.heightCm} onChange={(v: string) => update('heightCm', v)} placeholder="e.g., 170" min="100" max="230" required /><Field label="Weight (kg)" id="weight" value={data.weightKg} onChange={(v: string) => update('weightKg', v)} placeholder="e.g., 68" min="25" max="250" required /></div>{bmi ? <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 flex items-center justify-between"><div><p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">BMI · calculated automatically</p><p className="text-2xl font-semibold text-slate-900 mt-1">{bmi.toFixed(1)}</p></div><p className="text-sm text-slate-500 max-w-xs">Calculated from your current height and weight. It is recorded with this assessment.</p></div> : null}</CardContent></>; }



function Smoking({ data, update, baseline }: any) { return <><CardHeader><CardTitle>Smoking profile</CardTitle><CardDescription>Capture your current smoking exposure and history. This section is about your current profile, not a diagnosis.</CardDescription></CardHeader><CardContent className="space-y-6"><div className="space-y-2"><Label>Current smoking status *</Label><Select value={data.smokingStatus} onValueChange={(v) => update('smokingStatus', v)}><SelectTrigger><SelectValue placeholder="Select your current status" /></SelectTrigger><SelectContent><SelectItem value="every_day">Current smoker — every day</SelectItem><SelectItem value="some_days">Current smoker — some days</SelectItem><SelectItem value="not_current">Not currently smoking</SelectItem><SelectItem value="unknown">Prefer not to say / unknown</SelectItem></SelectContent></Select></div><div className="grid md:grid-cols-2 gap-5"><Field label="Cigarettes per day" id="cpd" value={data.cigarettesPerDay} onChange={(v: string) => update('cigarettesPerDay', v)} placeholder="e.g., 10" min="0" max="100" hint={baseline ? `Baseline: ${baseline.cigarettesPerDay}/day` : 'Enter 0 if not currently smoking'} /><Field label="Smoking start age" id="startAge" value={data.smokingStartAge} onChange={(v: string) => update('smokingStartAge', v)} placeholder="e.g., 19" min="10" max="120" /><Field label="Smoking duration (years)" id="years" value={data.yearsSmoking} onChange={(v: string) => update('yearsSmoking', v)} placeholder="e.g., 12" min="0" max="100" /><Field label="Previous quit attempts" id="quit" value={data.previousQuitAttempts} onChange={(v: string) => update('previousQuitAttempts', v)} placeholder="e.g., 2" min="0" max="100" /></div><div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">Smoking exposure is one part of the project-defined Health Impact Score. The model will use the current smoking features supplied to it.</div></CardContent></>; }



function Cardiovascular({ data, update, baseline }: any) {

  const fromDevice = Boolean(data.deviceReadingSource);

  return <>

    <CardHeader><CardTitle>Cardiovascular health</CardTitle><CardDescription>Use the readings captured from your device. Manual entry is available only when a device reading is not available.</CardDescription></CardHeader>

    <CardContent className="space-y-6">

      {fromDevice && <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 flex items-start gap-3"><CheckCircle2 className="size-5 text-emerald-600 mt-0.5"/><div><p className="text-sm font-semibold text-emerald-900">Device readings imported</p><p className="text-xs text-emerald-700 mt-1">Heart rate and blood pressure below were captured during Live Monitoring.</p></div></div>}

      <div className="grid md:grid-cols-2 gap-5">

        <Field label="Resting heart rate (bpm)" id="hr" value={data.heartRate} onChange={(v: string) => update('heartRate', v)} placeholder="e.g., 72" min="40" max="200" required hint={fromDevice ? 'Captured from MAX30102' : (baseline ? `Baseline: ${baseline.heartRate} bpm` : 'Enter a resting reading')} />

        <div><Label>Blood pressure (mmHg) *</Label><div className="grid grid-cols-2 gap-3 mt-1.5"><Input placeholder="Systolic" type="number" value={data.bloodPressureSystolic} onChange={(e) => update('bloodPressureSystolic', e.target.value)} /><Input placeholder="Diastolic" type="number" value={data.bloodPressureDiastolic} onChange={(e) => update('bloodPressureDiastolic', e.target.value)} /></div><p className="text-xs text-slate-400 mt-1.5">{fromDevice ? 'Captured from BP module' : (baseline ? `Baseline: ${baseline.bloodPressureSystolic}/${baseline.bloodPressureDiastolic} mmHg` : 'Enter the reading from your BP cuff')}</p></div>

      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">These cardiovascular values are model inputs. SpO₂ is stored separately as a live-monitoring measurement and is not used by the current ML model.</div>

    </CardContent>

  </>;

}



function Respiratory({ data, update }: any) {

  const fev1 = Number(data.fev1Ml), fvc = Number(data.fvcMl);

  const ratio = fev1 > 0 && fvc > 0 && fev1 <= fvc ? (fev1 / fvc).toFixed(2) : '';

  React.useEffect(() => { if (data.fev1Fvc !== ratio) update('fev1Fvc', ratio); }, [ratio, data.fev1Fvc, update]);

  return <>

    <CardHeader><CardTitle className="flex items-center gap-2"><Wind className="size-5 text-blue-600" />Respiratory health data</CardTitle><CardDescription>Enter values from your latest spirometry or lung-function report. BreathFree does not claim to measure lung function through the ESP32.</CardDescription></CardHeader>

    <CardContent className="space-y-6">

      <div className="grid md:grid-cols-2 gap-5">

        <Field label="FEV1" id="fev1" value={data.fev1Ml} onChange={(v: string) => update('fev1Ml', v)} placeholder="e.g., 2800" min="0" hint="Forced expiratory volume in 1 second · enter mL" />

        <Field label="FVC" id="fvc" value={data.fvcMl} onChange={(v: string) => update('fvcMl', v)} placeholder="e.g., 3500" min="0" hint="Forced vital capacity · enter mL" />

        <div><Label>FEV1 / FVC ratio</Label><div className="mt-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800">{ratio || '—'} <span className="font-normal text-slate-400">· calculated automatically</span></div><p className="text-xs text-slate-400 mt-1.5">Calculated as FEV1 ÷ FVC. Do not enter it manually.</p></div>

        <Field label="PEF" id="pef" value={data.pefMlS} onChange={(v: string) => update('pefMlS', v)} placeholder="e.g., 450" min="0" hint="Peak expiratory flow · enter mL/s" />

      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 flex gap-3"><Info className="size-5 text-blue-600 shrink-0 mt-0.5" /><div><p className="font-medium text-slate-800 text-sm">Where do these values come from?</p><p className="text-xs text-slate-500 mt-1 leading-5">FEV1, FVC and PEF normally come from a spirometry or lung-function report. If you do not have recent values, you can leave this section blank and update it later.</p></div></div>

    </CardContent>

  </>;

}



function Live({ data, update, navigate }: any) {

  const hasReadings = Boolean(data.heartRate && data.bloodPressureSystolic && data.bloodPressureDiastolic);

  const importDevice = () => {

    try {

      const raw = sessionStorage.getItem('breathfree_device_readings');

      if (!raw) return;

      const r = JSON.parse(raw);

      if (r.heartRate) update('heartRate', String(r.heartRate));

      if (r.systolicBP) update('bloodPressureSystolic', String(r.systolicBP));

      if (r.diastolicBP) update('bloodPressureDiastolic', String(r.diastolicBP));

      if (r.spo2) update('spo2', String(r.spo2));

      update('deviceReadingSource', 'ESP32');

    } catch {}

  };

  return <>

    <CardHeader><CardTitle>Live device readings</CardTitle><CardDescription>If your ESP32 is connected, capture heart rate, SpO₂ and blood pressure here. Otherwise continue and enter cardiovascular readings manually on the next step.</CardDescription></CardHeader>

    <CardContent className="space-y-6">

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-start gap-3"><Activity className="size-5 text-blue-600 mt-0.5"/><div><p className="text-sm font-semibold text-slate-800">What this step does</p><p className="text-xs text-slate-500 mt-1 leading-5">MAX30102 supplies heart rate and SpO₂. Your BP module supplies systolic and diastolic pressure. These readings are then carried into the cardiovascular section.</p></div></div>

      <div className="grid md:grid-cols-3 gap-4">

        <Reading label="Heart rate" value={data.heartRate ? `${data.heartRate} bpm` : 'Waiting'} source="MAX30102" />

        <Reading label="SpO₂" value={data.spo2 ? `${data.spo2}%` : 'Waiting'} source="MAX30102 · monitoring only" />

        <Reading label="Blood pressure" value={data.bloodPressureSystolic && data.bloodPressureDiastolic ? `${data.bloodPressureSystolic}/${data.bloodPressureDiastolic} mmHg` : 'Waiting'} source="BP module" />

      </div>

      <div className="flex flex-wrap gap-3"><Button
          type="button"
          variant="outline"
          onClick={() =>
            navigate('/monitoring', {
              state: {
                returnTo: '/assessment',
                resumeStep: 3,
                formData: data,
              },
            })
          }
        >
          Open Live Monitoring
        </Button><Button type="button" variant="secondary" onClick={importDevice}>Import latest device reading</Button></div>

      {!hasReadings && <p className="text-xs text-slate-500">No device reading is attached yet. You can continue and enter cardiovascular values manually on the next step if hardware is unavailable.</p>}

      {hasReadings && <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm text-emerald-800"><strong>Ready:</strong> device readings will be used in the cardiovascular section.</div>}

      <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4 text-sm text-amber-800"><strong>Model note:</strong> SpO₂ is stored for monitoring/history but is not currently passed to the trained Gradient Boosting model.</div>

    </CardContent>

  </>;

}



function Laboratory({ data, update }: any) { return <><CardHeader><CardTitle>Laboratory data</CardTitle><CardDescription>Add your latest total cholesterol value from a recent blood test or lipid profile.</CardDescription></CardHeader><CardContent className="space-y-6"><Field label="Total cholesterol (mg/dL)" id="chol" value={data.totalCholesterol} onChange={(v: string) => update('totalCholesterol', v)} placeholder="e.g., 192" min="50" max="500" hint="Use the total cholesterol value from your lab report" /><div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex gap-3"><FlaskConical className="size-5 text-slate-500 shrink-0" /><p className="text-sm text-slate-600">BreathFree does not measure cholesterol through the ESP32 hardware. This value is entered manually from your laboratory result.</p></div></CardContent></>; }



function Review({ data, bmi }: any) { const items = [['Age', data.age ? `${data.age} years` : '—'], ['Sex', data.sex || '—'], ['Height / Weight', data.heightCm && data.weightKg ? `${data.heightCm} cm / ${data.weightKg} kg` : '—'], ['BMI', bmi ? bmi.toFixed(1) : '—'], ['Smoking', data.smokingStatus || '—'], ['Cigarettes/day', data.cigarettesPerDay || '0'], ['Heart rate', data.heartRate ? `${data.heartRate} bpm` : '—'], ['Blood pressure', data.bloodPressureSystolic && data.bloodPressureDiastolic ? `${data.bloodPressureSystolic}/${data.bloodPressureDiastolic}` : '—'], ['FEV1 / FVC', data.fev1Fvc || 'Not provided'], ['FEV1 / FVC volumes', data.fev1Ml && data.fvcMl ? `${data.fev1Ml} / ${data.fvcMl} mL` : 'Not provided'], ['PEF', data.pefMlS ? `${data.pefMlS} mL/s` : 'Not provided'], ['Total cholesterol', data.totalCholesterol ? `${data.totalCholesterol} mg/dL` : 'Not provided'], ['SpO₂', data.spo2 ? `${data.spo2}%` : 'Not provided']]; return <><CardHeader><CardTitle>Review your assessment</CardTitle><CardDescription>Check the information before saving this assessment to your history.</CardDescription></CardHeader><CardContent><div className="grid sm:grid-cols-2 gap-3">{items.map(([l,v]) => <div key={l} className="rounded-lg border border-slate-200 p-3"><p className="text-xs text-slate-500">{l}</p><p className="font-medium text-slate-800 mt-1">{v}</p></div>)}</div><div className="mt-5 rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-500">Each submission is saved as a separate assessment record. Follow-up assessments will be compared with your baseline and previous records.</div></CardContent></>; }
