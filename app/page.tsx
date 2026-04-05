import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TestimonialsCarousel } from "@/components/TestimonialsCarousel"
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  LineChart,
  ShieldCheck,
  Sparkles,
  Trophy
} from "lucide-react"

export default function Home() {
  return (
    <div className="flex flex-col w-full bg-white">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden bg-slate-50">
        <div className="container mx-auto px-4 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-6 border border-primary/20 animate-fade-in">
            <Sparkles className="h-3 w-3" />
            <span>NEW: AI-POWERED ANALYTICS</span>
          </div>
          <h1 className="text-4xl lg:text-7xl font-extrabold tracking-tight mb-6 text-slate-900 animate-fade-in">
            Practice SAT Smarter with <span className="text-primary bg-clip-text text-transparent bg-[linear-gradient(110deg,#3b82f6,45%,#93c5fd,55%,#3b82f6)] bg-[length:250%_100%] animate-text-shimmer">SATGO.UZ</span>
          </h1>
          <p className="text-lg lg:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up">
            Accurate mock tests, analytics, and personalized preparation — all in one place. Master the SAT with the most advanced platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up [animation-delay:200ms]">
            <Link href="/auth/register">
              <Button size="lg" className="rounded-full px-8 text-base shadow-lg shadow-primary/20 bg-[#003366] hover:bg-slate-900 animate-pulse-slow">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="rounded-full px-8 text-base bg-white shadow-sm border-slate-200 text-slate-600 hover:bg-slate-50">
                View Dashboard (Demo)
              </Button>
            </Link>
          </div>

          {/* Abstract background elements */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10" />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 text-slate-900 uppercase tracking-tight">Why choose SATGO.UZ?</h2>
            <p className="text-slate-500 font-medium">The tools you need to excel, built for the modern digital SAT.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border border-slate-100 shadow-xl shadow-slate-200/40 bg-white transition-transform hover:-translate-y-1 animate-scale-in">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 mb-4 animate-pulse-icon">
                  <LineChart className="h-6 w-6" />
                </div>
                <CardTitle className="text-slate-900">In-depth Analytics</CardTitle>
                <CardDescription className="text-slate-500">
                  Track your progress with detailed breakdown by topic and difficulty.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border border-slate-100 shadow-xl shadow-slate-200/40 bg-white transition-transform hover:-translate-y-1 animate-scale-in [animation-delay:100ms]">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 mb-4 animate-pulse-icon [animation-delay:200ms]">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <CardTitle className="text-slate-900">Accurate Mock Tests</CardTitle>
                <CardDescription className="text-slate-500">
                  Experience the real test environment with full-length adaptive mock exams.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border border-slate-100 shadow-xl shadow-slate-200/40 bg-white transition-transform hover:-translate-y-1 animate-scale-in [animation-delay:200ms]">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 mb-4 animate-pulse-icon [animation-delay:400ms]">
                  <Trophy className="h-6 w-6" />
                </div>
                <CardTitle className="text-slate-900">Personalized Paths</CardTitle>
                <CardDescription className="text-slate-500">
                  Adaptive study plans that focus on your weakest areas to maximize gains.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-24 bg-slate-50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 text-slate-900 uppercase tracking-tight">Mastering the SAT is easy</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: BookOpen, title: "Learn", desc: "Access high-quality lessons and fundamental concepts." },
              { icon: CheckCircle2, title: "Practice", desc: "Solve thousands of realistic practice questions." },
              { icon: BarChart3, title: "Analyze", desc: "Identify your mistakes with AI-driven insights." },
              { icon: Trophy, title: "Achieve", desc: "Watch your score climb with every practice session." }
            ].map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center group">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-blue-600 mb-6 shadow-sm border border-slate-100 group-hover:scale-110 transition-all animate-float">
                  <step.icon className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">{step.title}</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-24 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <TestimonialsCarousel />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-28 bg-[#003366] text-white">
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-6xl font-black mb-8 animate-pulse-slow uppercase tracking-tight">Ready to crush the SAT?</h2>
          <p className="text-lg opacity-80 max-w-xl mx-auto mb-12 font-medium">
            Join thousands of students who have already improved their scores with SATGO.UZ.
          </p>
          <Link href="/auth/register">
            <Button size="lg" className="rounded-full px-12 py-7 text-xl bg-white text-[#003366] hover:bg-slate-100 border-none font-black uppercase tracking-widest shadow-2xl">
              Start Free Trial
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
