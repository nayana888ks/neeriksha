"use client";

import Link from "next/link";
import { VisitorCounter } from "../components/visitor-counter";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-blue-600">
              Neeriksha
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-gray-600 hover:text-gray-900">
                Features
              </a>
              <a href="#how-it-works" className="text-sm text-gray-600 hover:text-gray-900">
                How It Works
              </a>
              <a href="#rewards" className="text-sm text-gray-600 hover:text-gray-900">
                Rewards
              </a>
            </div>

            <div className="flex items-center gap-4">
              <VisitorCounter />
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="space-y-12">
            <div className="text-center space-y-4">
              <h1 className="text-5xl sm:text-6xl font-bold text-gray-900">
                Report Issues. <span className="text-blue-600">Earn Rewards.</span>
              </h1>
              <p className="text-xl text-gray-600">
                Empower your community to report and track issues together. Get rewarded for helping make your
                neighborhood better.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 max-w-2xl mx-auto">
              {/* Users Box */}
              <Link href="/user" className="group">
                <div className="h-40 rounded-lg bg-gradient-to-br from-blue-100 to-cyan-100 border-2 border-blue-600 hover:border-blue-700 hover:shadow-lg transition-all flex items-center justify-center cursor-pointer">
                  <div className="text-center">
                    <div className="text-5xl mb-2">👥</div>
                    <p className="text-xl font-bold text-gray-900">Users</p>
                    <p className="text-sm text-gray-600">Report issues & earn rewards</p>
                  </div>
                </div>
              </Link>

              {/* Authority Box */}
              <Link href="/authority/login" className="group">
                <div className="h-40 rounded-lg bg-gradient-to-br from-orange-100 to-amber-100 border-2 border-orange-600 hover:border-orange-700 hover:shadow-lg transition-all flex items-center justify-center cursor-pointer">
                  <div className="text-center">
                    <div className="text-5xl mb-2">🏛️</div>
                    <p className="text-xl font-bold text-gray-900">Authority</p>
                    <p className="text-sm text-gray-600">Manage & resolve issues</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-4 py-20 sm:px-6 lg:px-8 bg-gray-50">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl font-bold text-gray-900">Why Choose Neeriksha?</h2>
            <p className="text-lg text-gray-600">Built for communities, by communities</p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <FeatureCard
              icon="✓"
              title="Easy Reporting"
              description="Report issues in seconds with our simple, intuitive interface"
            />
            <FeatureCard
              icon="⚡"
              title="Real-Time Updates"
              description="Stay informed with instant notifications on issue status"
            />
            <FeatureCard
              icon="🎖️"
              title="Earn Rewards"
              description="Get points and badges for contributing to your community"
            />
            <FeatureCard
              icon="👥"
              title="Community Driven"
              description="Build trust through transparency and collaboration"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-4xl font-bold text-center mb-16 text-gray-900">How It Works</h2>

          <div className="grid gap-8 md:grid-cols-3">
            <StepCard
              step={1}
              title="Create Account"
              description="Sign up with your email and create your profile in seconds"
            />
            <StepCard
              step={2}
              title="Report Issues"
              description="Document problems in your community with photos and details"
            />
            <StepCard step={3} title="Earn & Track" description="Earn points as issues get resolved and track impact" />
          </div>
        </div>
      </section>

      {/* Gamification Section */}
      <section id="rewards" className="px-4 py-20 sm:px-6 lg:px-8 bg-gray-50">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl font-bold text-gray-900">Level Up Your Impact</h2>
            <p className="text-lg text-gray-600">Compete on the leaderboard and unlock exclusive achievements</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <GamificationCard
              title="Reputation Points"
              description="Earn points for every issue you report and resolve"
              stat="Up to 500 pts"
            />
            <GamificationCard
              title="Achievements"
              description="Unlock special badges as you reach milestones"
              stat="15+ Badges"
            />
            <GamificationCard
              title="Leaderboards"
              description="Compete with community members monthly"
              stat="Real-time Ranking"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 md:grid-cols-4 mb-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Security
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Community</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Forum
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Events
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>
                  <a href="#" className="hover:text-gray-900">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Contact
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Careers
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Terms
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-gray-900">
                    Cookies
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t pt-8 text-center text-sm text-gray-500">
            <p>&copy; 2025 Neeriksha. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* -------------------------------------------------- */
/* Small helper subcomponents used above             */
/* -------------------------------------------------- */

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="p-6 bg-white rounded-lg border border-gray-200 hover:border-blue-500 transition-colors">
      <div className="text-3xl mb-4">{icon}</div>
      <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}

function StepCard({ step, title, description }: { step: number; title: string; description: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex-shrink-0 flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white font-semibold">
        {step}
      </div>
      <div>
        <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
  );
}

function GamificationCard({ title, description, stat }: { title: string; description: string; stat: string }) {
  return (
    <div className="p-6 bg-white rounded-lg border border-gray-200 text-center hover:border-blue-500 transition-colors">
      <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600 mb-4">{description}</p>
      <div className="text-2xl font-bold text-blue-600">{stat}</div>
    </div>
  );
}
