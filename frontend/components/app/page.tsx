"use client";

import Link from "next/link";
import { VisitorCounter } from "../visitor-counter"; // relative import inside components folder

export default function LandingPageComponent() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Navbar */}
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

            <VisitorCounter />
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-10 text-center">
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900">
            Report Issues. <span className="text-blue-600">Earn Rewards.</span>
          </h1>
          <p className="text-xl text-gray-600">
            Empower your community to report & track local issues — and get rewarded for impact.
          </p>

          <div className="grid gap-8 md:grid-cols-2 max-w-2xl mx-auto">
            <Link href="/user" className="group">
              <div className="h-40 rounded-lg bg-gradient-to-br from-blue-100 to-cyan-100 border-2 border-blue-600 hover:border-blue-700 hover:shadow-lg transition-all flex items-center justify-center cursor-pointer">
                <div className="text-center">
                  <div className="text-5xl mb-2">👥</div>
                  <p className="text-xl font-bold text-gray-900">Users</p>
                  <p className="text-sm text-gray-600">Report issues & earn rewards</p>
                </div>
              </div>
            </Link>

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
      </section>
    </div>
  );
}
