import * as React from "react"
import { Head } from "@inertiajs/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { Settings } from "lucide-react"

/**
 * Base Settings Page Component
 *
 * A flexible settings page component that provides:
 * - Sidebar navigation for different settings sections
 * - Responsive layout
 * - Section grouping
 * - Form validation and state management
 *
 * @example
 * <BaseSettingsPage
 *   title="Settings"
 *   description="Manage your account settings"
 *   sections={[
 *     {
 *       id: "profile",
 *       label: "Profile",
 *       icon: <User className="h-4 w-4" />,
 *       component: <ProfileSettings />
 *     },
 *     {
 *       id: "security",
 *       label: "Security",
 *       icon: <Shield className="h-4 w-4" />,
 *       component: <SecuritySettings />
 *     }
 *   ]}
 * />
 */

interface SettingsSection {
  id: string
  label: string
  description?: string
  icon?: React.ReactNode
  component: React.ReactNode
  disabled?: boolean
}

interface BaseSettingsPageProps {
  title?: string
  description?: string
  sections: SettingsSection[]
  defaultSection?: string
  className?: string
  sidebarClassName?: string
  contentClassName?: string
}

export function BaseSettingsPage({
  title = "Settings",
  description = "Manage your account settings and preferences",
  sections,
  defaultSection,
  className,
  sidebarClassName,
  contentClassName
}: BaseSettingsPageProps) {
  const [activeSection, setActiveSection] = React.useState(
    defaultSection || sections[0]?.id || ""
  )

  // Update URL to reflect current section (optional)
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href)
      if (activeSection && activeSection !== sections[0]?.id) {
        url.searchParams.set("section", activeSection)
      } else {
        url.searchParams.delete("section")
      }
      window.history.replaceState({}, "", url.toString())
    }
  }, [activeSection, sections])

  // Read section from URL on mount
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search)
      const sectionFromUrl = params.get("section")
      if (sectionFromUrl && sections.find(s => s.id === sectionFromUrl)) {
        setActiveSection(sectionFromUrl)
      }
    }
  }, [sections])

  const currentSection = sections.find(s => s.id === activeSection)

  return (
    <div className={cn("space-y-6", className)}>
      <Head title={title} />

      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Settings className="h-6 w-6" />
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        </div>
        {description && (
          <p className="text-muted-foreground">{description}</p>
        )}
      </div>

      <Separator />

      {/* Settings Content */}
      <div className="flex flex-col space-y-8 lg:flex-row lg:space-y-0 lg:space-x-12">
        {/* Sidebar Navigation */}
        <aside className={cn("w-full lg:w-48", sidebarClassName)}>
          <nav className="flex flex-col space-y-1">
            {sections.map((section) => (
              <Button
                key={section.id}
                variant={activeSection === section.id ? "secondary" : "ghost"}
                disabled={section.disabled}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  "w-full justify-start rounded-md px-3 py-2 text-left text-sm font-medium",
                  "hover:bg-muted/50 transition-colors",
                  section.disabled && "opacity-50 cursor-not-allowed"
                )}
              >
                <div className="flex items-center space-x-2">
                  {section.icon && (
                    <span className="flex-shrink-0">{section.icon}</span>
                  )}
                  <span>{section.label}</span>
                </div>
              </Button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <div className={cn("flex-1 space-y-6", contentClassName)}>
          {currentSection && (
            <div className="space-y-6">
              {/* Section Header */}
              <div className="space-y-2">
                <h2 className="text-xl font-semibold">{currentSection.label}</h2>
                {currentSection.description && (
                  <p className="text-sm text-muted-foreground">
                    {currentSection.description}
                  </p>
                )}
              </div>

              {/* Section Content */}
              <div>{currentSection.component}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * Settings Section Card
 * A wrapper component for individual settings sections
 */
interface SettingsSectionCardProps {
  title?: string
  description?: string
  children: React.ReactNode
  className?: string
  footer?: React.ReactNode
}

export function SettingsSectionCard({
  title,
  description,
  children,
  className,
  footer
}: SettingsSectionCardProps) {
  return (
    <Card className={className}>
      {(title || description) && (
        <CardHeader>
          {title && <CardTitle>{title}</CardTitle>}
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
      )}
      <CardContent className="space-y-4">
        {children}
      </CardContent>
      {footer && (
        <>
          <Separator />
          <CardContent className="pt-6">
            {footer}
          </CardContent>
        </>
      )}
    </Card>
  )
}

/**
 * Settings Field Group
 * Groups related form fields together
 */
interface SettingsFieldGroupProps {
  title?: string
  description?: string
  children: React.ReactNode
  className?: string
}

export function SettingsFieldGroup({
  title,
  description,
  children,
  className
}: SettingsFieldGroupProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {(title || description) && (
        <div className="space-y-1">
          {title && (
            <h3 className="text-sm font-medium leading-none">{title}</h3>
          )}
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      <div className="space-y-4">{children}</div>
    </div>
  )
}

/**
 * Hook for managing settings page state
 */
export function useSettingsPage(sections: SettingsSection[], defaultSection?: string) {
  const [activeSection, setActiveSection] = React.useState(
    defaultSection || sections[0]?.id || ""
  )
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false)

  const getCurrentSection = () => {
    return sections.find(s => s.id === activeSection)
  }

  const navigateToSection = (sectionId: string) => {
    if (hasUnsavedChanges) {
      const confirm = window.confirm(
        "You have unsaved changes. Are you sure you want to navigate away?"
      )
      if (!confirm) return
    }
    setActiveSection(sectionId)
    setHasUnsavedChanges(false)
  }

  const markAsChanged = () => setHasUnsavedChanges(true)
  const markAsSaved = () => setHasUnsavedChanges(false)

  return {
    activeSection,
    setActiveSection: navigateToSection,
    getCurrentSection,
    hasUnsavedChanges,
    markAsChanged,
    markAsSaved
  }
}
