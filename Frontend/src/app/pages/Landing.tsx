import React from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { HeartPulse, Activity, TrendingDown, BarChart2, User } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Authenticated users go straight to their dashboard
  if (user) {
    navigate('/dashboard');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HeartPulse className="size-8 text-blue-600" />
            <h1 className="text-2xl">BreathFree</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={() => navigate('/login')} variant="outline">Login</Button>
            <Button onClick={() => navigate('/signup')}>Sign Up Free</Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-5xl">
              Personal Health Monitoring for
              <span className="text-blue-600"> Smokers</span>
            </h2>
            <p className="text-xl text-gray-600">
              Track your cardiovascular health and smoking habits over time. Compare every assessment against
              your personal baseline and watch your health score improve.
            </p>
            <div className="flex gap-4">
              <Button size="lg" onClick={() => navigate('/signup')} className="text-lg px-8">
                Get Started Free
              </Button>
              <Button size="lg" onClick={() => navigate('/login')} variant="outline" className="text-lg px-8">
                Login
              </Button>
            </div>
          </div>
          <div className="relative">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1555708982-8645ec9ce3cc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZWFsdGglMjB3ZWxsbmVzcyUyMGx1bmdzfGVufDF8fHx8MTc3MTYwNTg2MXww&ixlib=rb-4.1.0&q=80&w=1080"
              alt="Health and wellness"
              className="rounded-2xl shadow-2xl w-full"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h3 className="text-3xl text-center mb-4">How BreathFree Works</h3>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            A personal health monitoring system — not a one-time quiz. Every assessment builds your unique health history.
          </p>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: <User className="size-10 text-blue-600 mb-2" />, title: 'Create Profile', desc: 'Sign up and take your baseline assessment to establish your personal starting point.' },
              { icon: <Activity className="size-10 text-green-600 mb-2" />, title: 'Track Metrics', desc: 'Log your heart rate, blood pressure, and smoking data regularly.' },
              { icon: <BarChart2 className="size-10 text-purple-600 mb-2" />, title: 'See Your Trends', desc: 'Compare every assessment against your baseline with interactive charts.' },
              { icon: <TrendingDown className="size-10 text-red-600 mb-2" />, title: 'Act on Insights', desc: 'Get personalized recommendations that adapt to your real progress.' },
            ].map(({ icon, title, desc }) => (
              <Card key={title}>
                <CardHeader>
                  {icon}
                  <CardTitle>{title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{desc}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-5xl mb-2">20 min</div>
              <p className="text-xl text-blue-100">After quitting, heart rate starts to normalize</p>
            </div>
            <div>
              <div className="text-5xl mb-2">50%</div>
              <p className="text-xl text-blue-100">Heart disease risk drops within 1 year</p>
            </div>
            <div>
              <div className="text-5xl mb-2">15 yr</div>
              <p className="text-xl text-blue-100">Heart risk equals a non-smoker after 15 years smoke-free</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <h3 className="text-4xl">Start Tracking Your Health Journey</h3>
          <p className="text-xl text-gray-600">
            Create a free account. Take your baseline. Watch your health score improve over time.
          </p>
          <Button size="lg" onClick={() => navigate('/signup')} className="text-lg px-8">
            Sign Up — It's Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            © 2026 BreathFree · Health awareness tool only · Consult a healthcare professional for medical advice
          </p>
        </div>
      </footer>
    </div>
  );
}
