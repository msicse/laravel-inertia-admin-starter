import * as React from "react"
import { Link } from "@inertiajs/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { BarChart3, TrendingUp, TrendingDown, Minus } from "lucide-react"

/**
 * Base Dashboard Component
 *
 * A flexible dashboard component that provides:
 * - Stat cards with trends
 * - Chart sections
 * - Quick actions
 * - Recent activity feed
 * - Responsive layout
 *
 * @example
 * <BaseDashboard
 *   title="Dashboard"
 *   description="Overview of your system"
 *   stats={[
 *     { label: "Total Users", value: 1234, trend: { value: 12, direction: "up" } },
 *     { label: "Revenue", value: "$45,231", trend: { value: 5.1, direction: "up" } }
 *   ]}
 *   charts={[
 *     { title: "User Growth", component: <UserGrowthChart /> },
 *     { title: "Revenue Trend", component: <RevenueChart /> }
 *   ]}
 * />
 */

interface StatCard {
  label: string
  value: string | number
  description?: string
  trend?: {
    value: number
    direction: "up" | "down" | "neutral"
    period?: string
  }
  icon?: React.ReactNode
  href?: string
  color?: "default" | "success" | "warning" | "error"
}

interface ChartSection {
  title: string
  description?: string
  component: React.ReactNode
  span?: 1 | 2 | 3 | 4 // Grid span
  height?: string
}

interface QuickAction {
  label: string
  description?: string
  icon?: React.ReactNode
  href?: string
  onClick?: () => void
  variant?: "default" | "secondary" | "outline"
}

interface ActivityItem {
  id: string
  title: string
  description?: string
  timestamp: string
  icon?: React.ReactNode
  href?: string
  type?: "info" | "success" | "warning" | "error"
}

interface BaseDashboardProps {
  title?: string
  description?: string
  stats?: StatCard[]
  charts?: ChartSection[]
  quickActions?: QuickAction[]
  recentActivity?: ActivityItem[]
  customSections?: React.ReactNode[]
  className?: string
}

export function BaseDashboard({
  title = "Dashboard",
  description = "Overview of your system",
  stats = [],
  charts = [],
  quickActions = [],
  recentActivity = [],
  customSections = [],
  className
}: BaseDashboardProps) {

  const getTrendIcon = (direction: "up" | "down" | "neutral") => {
    switch (direction) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Minus className="h-4 w-4 text-gray-500" />
    }
  }

  const getTrendColor = (direction: "up" | "down" | "neutral") => {
    switch (direction) {
      case "up":
        return "text-green-600"
      case "down":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  const getStatCardColor = (color: StatCard["color"]) => {
    switch (color) {
      case "success":
        return "border-green-200 bg-green-50"
      case "warning":
        return "border-yellow-200 bg-yellow-50"
      case "error":
        return "border-red-200 bg-red-50"
      default:
        return ""
    }
  }

  const getActivityTypeColor = (type: ActivityItem["type"]) => {
    switch (type) {
      case "success":
        return "text-green-600 bg-green-100"
      case "warning":
        return "text-yellow-600 bg-yellow-100"
      case "error":
        return "text-red-600 bg-red-100"
      default:
        return "text-blue-600 bg-blue-100"
    }
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      {(title || description) && (
        <div className="space-y-2">
          {title && <h1 className="text-3xl font-bold tracking-tight">{title}</h1>}
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
      )}

      {/* Stats Grid */}
      {stats.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Card key={index} className={cn("cursor-pointer transition-colors hover:bg-muted/50", getStatCardColor(stat.color))}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between space-y-0 pb-2">
                  <p className="text-sm font-medium">{stat.label}</p>
                  {stat.icon && (
                    <div className="h-8 w-8 rounded-md bg-muted/50 p-2 flex items-center justify-center">
                      {stat.icon}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{stat.value}</p>
                  {stat.description && (
                    <p className="text-xs text-muted-foreground">{stat.description}</p>
                  )}
                  {stat.trend && (
                    <div className="flex items-center space-x-1 text-xs">
                      {getTrendIcon(stat.trend.direction)}
                      <span className={cn("font-medium", getTrendColor(stat.trend.direction))}>
                        {stat.trend.value}%
                      </span>
                      {stat.trend.period && (
                        <span className="text-muted-foreground">from {stat.trend.period}</span>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
              {stat.href && (
                <Link href={stat.href} className="absolute inset-0" />
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      {quickActions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {quickActions.map((action, index) => (
                <div key={index}>
                  {action.href ? (
                    <Link href={action.href}>
                      <Button variant={action.variant || "outline"} className="w-full justify-start h-auto p-4">
                        <div className="flex items-start space-x-3">
                          {action.icon && (
                            <div className="mt-0.5">{action.icon}</div>
                          )}
                          <div className="text-left">
                            <div className="font-medium">{action.label}</div>
                            {action.description && (
                              <div className="text-xs text-muted-foreground mt-1">
                                {action.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      variant={action.variant || "outline"}
                      className="w-full justify-start h-auto p-4"
                      onClick={action.onClick}
                    >
                      <div className="flex items-start space-x-3">
                        {action.icon && (
                          <div className="mt-0.5">{action.icon}</div>
                        )}
                        <div className="text-left">
                          <div className="font-medium">{action.label}</div>
                          {action.description && (
                            <div className="text-xs text-muted-foreground mt-1">
                              {action.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts Grid */}
      {charts.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          {charts.map((chart, index) => (
            <Card key={index} className={cn(
              chart.span === 2 ? "lg:col-span-2" : "",
              chart.span === 3 ? "lg:col-span-3" : "",
              chart.span === 4 ? "lg:col-span-4" : ""
            )}>
              <CardHeader>
                <CardTitle>{chart.title}</CardTitle>
                {chart.description && (
                  <p className="text-sm text-muted-foreground">{chart.description}</p>
                )}
              </CardHeader>
              <CardContent>
                <div style={{ height: chart.height || "350px" }}>
                  {chart.component}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Two Column Layout for Activity and Custom Sections */}
      {(recentActivity.length > 0 || customSections.length > 0) && (
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Recent Activity */}
          {recentActivity.length > 0 && (
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={activity.id} className="space-y-3">
                    <div className="flex items-start space-x-3">
                      {activity.icon && (
                        <div className={cn(
                          "mt-1 h-8 w-8 rounded-full flex items-center justify-center text-xs",
                          getActivityTypeColor(activity.type)
                        )}>
                          {activity.icon}
                        </div>
                      )}
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">
                            {activity.href ? (
                              <Link href={activity.href} className="hover:underline">
                                {activity.title}
                              </Link>
                            ) : (
                              activity.title
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {activity.timestamp}
                          </p>
                        </div>
                        {activity.description && (
                          <p className="text-xs text-muted-foreground">
                            {activity.description}
                          </p>
                        )}
                      </div>
                    </div>
                    {index < recentActivity.length - 1 && <Separator />}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Custom Sections */}
          {customSections.length > 0 && (
            <div className={cn(
              "space-y-4",
              recentActivity.length > 0 ? "lg:col-span-2" : "lg:col-span-3"
            )}>
              {customSections.map((section, index) => (
                <div key={index}>{section}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Stat Card Component
 * Can be used independently for custom layouts
 */
export function DashboardStatCard({ stat, className }: { stat: StatCard; className?: string }) {
  const getTrendIcon = (direction: "up" | "down" | "neutral") => {
    switch (direction) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Minus className="h-4 w-4 text-gray-500" />
    }
  }

  const getTrendColor = (direction: "up" | "down" | "neutral") => {
    switch (direction) {
      case "up":
        return "text-green-600"
      case "down":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  const getStatCardColor = (color: StatCard["color"]) => {
    switch (color) {
      case "success":
        return "border-green-200 bg-green-50"
      case "warning":
        return "border-yellow-200 bg-yellow-50"
      case "error":
        return "border-red-200 bg-red-50"
      default:
        return ""
    }
  }

  return (
    <Card className={cn("cursor-pointer transition-colors hover:bg-muted/50", getStatCardColor(stat.color), className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between space-y-0 pb-2">
          <p className="text-sm font-medium">{stat.label}</p>
          {stat.icon && (
            <div className="h-8 w-8 rounded-md bg-muted/50 p-2 flex items-center justify-center">
              {stat.icon}
            </div>
          )}
        </div>
        <div className="space-y-1">
          <p className="text-2xl font-bold">{stat.value}</p>
          {stat.description && (
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          )}
          {stat.trend && (
            <div className="flex items-center space-x-1 text-xs">
              {getTrendIcon(stat.trend.direction)}
              <span className={cn("font-medium", getTrendColor(stat.trend.direction))}>
                {stat.trend.value}%
              </span>
              {stat.trend.period && (
                <span className="text-muted-foreground">from {stat.trend.period}</span>
              )}
            </div>
          )}
        </div>
      </CardContent>
      {stat.href && (
        <Link href={stat.href} className="absolute inset-0" />
      )}
    </Card>
  )
}
