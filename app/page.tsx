"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, Shield, Users, Bot, Sparkles, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function LandingPage() {
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null)

  const features = [
    {
      icon: Bot,
      title: "AI Mediation",
      description: "Let AI handle sensitive conversations and payment reminders with empathy and professionalism.",
    },
    {
      icon: Shield,
      title: "Trust Scores",
      description: "Build and track credibility through transparent, fair trust scoring that both parties can see.",
    },
    {
      icon: Users,
      title: "Legal-Free Agreements",
      description: "Create binding social agreements with witnesses - no lawyers, no courts, just trust.",
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Navigation */}
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-background/40 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <motion.img 
              whileHover={{ rotate: 10, scale: 1.1 }}
              src="/logo.png" 
              alt="TrustFirst" 
              className="h-10 w-10 object-contain" 
            />
            <span className="text-xl font-bold tracking-tight text-gradient">TrustFirst</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/auth/signin">
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button className="bg-primary hover:bg-primary/90 rounded-full shadow-lg hover:shadow-primary/25 transition-all">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative flex min-h-screen flex-col items-center justify-center px-4 pt-16">
        <div className="animated-gradient-bg absolute inset-0 opacity-[0.03] pointer-events-none" />
        
        {/* Decorative Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald/20 rounded-full blur-[128px] pointer-events-none" />

        <motion.div 
          className="relative z-10 mx-auto max-w-5xl text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-5 py-2.5 text-sm text-primary shadow-[0_0_15px_rgba(var(--primary),0.1)] backdrop-blur-md">
            <Sparkles className="h-4 w-4" />
            <span className="font-medium">Powered by Web3 & AI Mediation</span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="mb-6 text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl md:text-7xl lg:text-8xl text-balance">
            Trust & Transparency in{" "}
            <span className="text-gradient">Informal Finance</span>
          </motion.h1>

          <motion.p variants={itemVariants} className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground sm:text-xl text-pretty">
            The modern way to manage money between friends and family. Create agreements,
            track trust scores, and let AI handle the awkward conversations.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/auth/signup">
              <Button
                size="lg"
                className="group h-14 min-w-[200px] rounded-full bg-primary text-primary-foreground text-lg font-semibold hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all hover:scale-105"
              >
                Sign Up Free
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="/auth/signin">
              <Button
                size="lg"
                variant="outline"
                className="h-14 min-w-[200px] rounded-full border-border/50 text-lg font-semibold bg-background/50 backdrop-blur-md hover:bg-secondary transition-all hover:scale-105"
              >
                Sign In
              </Button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div variants={containerVariants} className="mt-20 flex flex-wrap items-center justify-center gap-8 sm:gap-16">
            {[
              { value: "10K+", label: "Active Users" },
              { value: "₩2M+", label: "Managed Securely" },
              { value: "99%", label: "Trust Rate" },
            ].map((stat) => (
              <motion.div key={stat.label} variants={itemVariants} className="text-center">
                <div className="text-4xl font-black text-foreground mb-1">{stat.value}</div>
                <div className="text-sm font-medium text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce"
        >
          <div className="flex h-12 w-7 items-start justify-center rounded-full border-2 border-muted-foreground/30 p-2">
            <div className="h-2 w-1 rounded-full bg-muted-foreground/50" />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative py-32 z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-20 text-center"
          >
            <h2 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Everything you need for{" "}
              <span className="text-gradient">trusted lending</span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Built for the real world, where money and relationships need to coexist peacefully.
            </p>
          </motion.div>

          <div className="grid gap-8 md:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="glass-card group p-8 rounded-3xl transition-transform hover:-translate-y-2 cursor-pointer"
                onMouseEnter={() => setHoveredFeature(index)}
                onMouseLeave={() => setHoveredFeature(null)}
              >
                <div
                  className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-500 shadow-lg ${hoveredFeature === index
                      ? "bg-primary text-primary-foreground shadow-primary/30 scale-110 rotate-3"
                      : "bg-secondary text-primary shadow-transparent"
                    }`}
                >
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="mb-4 text-2xl font-bold">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">{feature.description}</p>
                <ChevronRight
                  className={`absolute bottom-8 right-8 h-6 w-6 text-primary transition-all duration-300 ${hoveredFeature === index ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
                    }`}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative border-t border-white/5 bg-secondary/10 py-32 z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-20 text-center"
          >
            <h2 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
              How TrustFirst Works
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Three simple steps to stress-free lending between friends and family.
            </p>
          </motion.div>

          <div className="grid gap-12 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Create Agreement",
                description: "Set up a trust agreement with loan details, return date, and optionally add a witness.",
              },
              {
                step: "02",
                title: "Track Progress",
                description: "Monitor trust scores, receive AI-powered reminders, and keep everything transparent.",
              },
              {
                step: "03",
                title: "Settle Securely",
                description: "Upload payment proofs, get AI mediation if needed, and close agreements smoothly.",
              },
            ].map((item, index) => (
              <motion.div 
                key={item.step} 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="relative pl-8 md:pl-0"
              >
                <div className="absolute -left-2 top-0 md:static md:mb-6 text-7xl font-black text-primary/10 tracking-tighter">
                  {item.step}
                </div>
                <h3 className="mb-4 text-2xl font-bold">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 overflow-hidden z-10">
        <div className="absolute inset-0 bg-primary/5" />
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="mb-6 text-4xl font-bold tracking-tight sm:text-6xl text-balance">
              Ready to transform how you lend?
            </h2>
            <p className="mx-auto mb-10 max-w-2xl text-xl text-muted-foreground">
              Join thousands of users who have simplified their informal finances with TrustFirst.
            </p>
            <Link href="/auth/signup">
              <Button
                size="lg"
                className="group h-16 px-12 rounded-full bg-primary text-primary-foreground text-xl font-bold hover:bg-primary/90 shadow-2xl shadow-primary/30 transition-all hover:scale-105"
              >
                Get Started Free
                <ArrowRight className="ml-3 h-6 w-6 transition-transform group-hover:translate-x-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 relative z-10 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="TrustFirst" className="h-8 w-8 object-contain opacity-80" />
            <span className="font-bold text-gradient">TrustFirst</span>
          </div>
          <p className="text-sm text-muted-foreground font-medium">
            © 2026 TrustFirst. Building trust, one agreement at a time.
          </p>
        </div>
      </footer>
    </div>
  )
}
