"use client"

const Trophy = () => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
)

const Star = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
)

const Zap = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M13 2H3v10h10V2zm8 0h-7v7h7V2zM3 13h10v9H3v-9zm17 4h-4v4h-3v-4h-4v-3h4v-4h3v4h4v3z" />
  </svg>
)

const Award = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
)

const Target = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5z" />
  </svg>
)

const Flame = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12.75 3.75c0-.413.337-.75.75-.75s.75.337.75.75c0 1.154.929 2.098 2.07 2.117.64.01 1.163.533 1.163 1.174 0 .712-.579 1.291-1.291 1.291h-.002c-1.154.018-2.098.929-2.097 2.07 0 .712-.579 1.291-1.291 1.291s-1.291-.579-1.291-1.291c-.002-1.154.929-2.098 2.07-2.117.712 0 1.291-.579 1.291-1.291 0-.64-.533-1.163-1.174-1.163-1.154 0-2.098-.929-2.117-2.07" />
  </svg>
)

import { Card } from "@/components/ui/card"

interface GamificationSidebarProps {
  userLevel?: number
  userPoints?: number
  userStreak?: number
}

export function GamificationSidebar({ userLevel = 5, userPoints = 2450, userStreak = 12 }: GamificationSidebarProps) {
  const nextLevelPoints = 3000
  const progressPercentage = (userPoints / nextLevelPoints) * 100

  const achievements = [
    { id: 1, name: "First Report", icon: "🎯", unlocked: true },
    { id: 2, name: "Top Contributor", icon: "⭐", unlocked: true },
    { id: 3, name: "Issue Resolver", icon: "✅", unlocked: true },
    { id: 4, name: "Community Hero", icon: "🦸", unlocked: false },
    { id: 5, name: "100 Reports", icon: "💯", unlocked: false },
    { id: 6, name: "Leaderboard Champion", icon: "👑", unlocked: false },
  ]

  const leaderboard = [
    { rank: 1, name: "Sarah Chen", points: 5800, badge: "⭐" },
    { rank: 2, name: "Marcus Johnson", points: 4920, badge: "🥈" },
    { rank: 3, name: "You", points: userPoints, badge: "🥉", isUser: true },
    { rank: 4, name: "Emma Rodriguez", points: 2100, badge: "" },
    { rank: 5, name: "David Kim", points: 1850, badge: "" },
  ]

  return (
    <div className="space-y-6">
      {/* Level Progress Card */}
      <Card className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy />
              <span className="text-sm font-semibold">Level {userLevel}</span>
            </div>
            <span className="text-xs text-foreground/70">
              {userPoints.toLocaleString()} / {nextLevelPoints.toLocaleString()} pts
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-border rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          {/* Level Details */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <div className="text-lg font-bold text-primary">{userStreak}</div>
              <div className="text-foreground/70">Day Streak</div>
            </div>
            <div>
              <div className="text-orange-500 flex justify-center mb-1">
                <Flame />
              </div>
              <div className="text-foreground/70">Active</div>
            </div>
            <div>
              <div className="text-lg font-bold text-accent">+150</div>
              <div className="text-foreground/70">This Month</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Achievements Section */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Award />
          Achievements
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {achievements.map((achievement) => (
            <button
              key={achievement.id}
              className={`p-3 rounded-lg text-center transition-all ${
                achievement.unlocked
                  ? "bg-accent/10 border-accent/30 border cursor-pointer hover:border-accent/50"
                  : "bg-muted border-border border opacity-50 cursor-not-allowed"
              }`}
              title={achievement.name}
            >
              <div className="text-2xl mb-1">{achievement.icon}</div>
              <div className="text-xs font-medium text-foreground/70">{achievement.name}</div>
            </button>
          ))}
        </div>
      </Card>

      {/* Leaderboard Section */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Star />
          Leaderboard
        </h3>
        <div className="space-y-2">
          {leaderboard.map((entry) => (
            <div
              key={entry.rank}
              className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                entry.isUser ? "bg-primary/10 border-primary/30 border font-semibold" : "hover:bg-muted"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-foreground/70 w-6">#{entry.rank}</span>
                <span className="text-sm">{entry.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-foreground/70">{entry.points.toLocaleString()}</span>
                {entry.badge && <span className="text-lg">{entry.badge}</span>}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Stats */}
      <Card className="p-6 bg-muted/50">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Zap />
          Quick Stats
        </h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-foreground/70">Total Reports</span>
            <span className="font-semibold">24</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/70">Issues Resolved</span>
            <span className="font-semibold">8</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/70">Community Rank</span>
            <span className="font-semibold">Top 5%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/70">Avg. Resolution Time</span>
            <span className="font-semibold">3 days</span>
          </div>
        </div>
      </Card>

      {/* Rewards Info */}
      <Card className="p-4 bg-accent/10 border-accent/30">
        <div className="flex gap-3">
          <div className="text-accent flex-shrink-0 mt-0.5">
            <Target />
          </div>
          <div className="text-sm">
            <p className="font-semibold text-foreground mb-1">Next Milestone</p>
            <p className="text-foreground/70">
              Reach 3,000 points to unlock Level 6 and the "Community Hero" achievement!
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
