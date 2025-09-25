import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowLeft, Clock, Wrench, AlertTriangle } from "lucide-react";

interface ComingSoonProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  backUrl?: string;
  backLabel?: string;
  expectedFeatures?: string[];
  category?: string;
}

const ComingSoon: React.FC<ComingSoonProps> = ({
  title,
  description,
  icon,
  backUrl = "/admin/settings",
  backLabel = "Back to Settings",
  expectedFeatures = [],
  category = "Settings"
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={backUrl}>
          <Button variant="ghost" size="sm" className="admin-button">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {backLabel}
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-100">
            {icon}
          </div>
          <div>
            <h1 className="admin-page-title">{title}</h1>
            <p className="text-body-default text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto admin-section">
        <Card className="admin-card border-status-warning/30 bg-status-warning/5">
          <CardHeader className="text-center admin-card-content">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-status-warning/10 rounded-full">
                <Wrench className="h-12 w-12 text-status-warning" />
              </div>
            </div>
            <CardTitle className="admin-section-header text-status-warning">Coming Soon</CardTitle>
            <CardDescription className="text-body-large text-text-secondary">
              This {category.toLowerCase()} page is currently under development
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center admin-card-content">
            <div className="flex justify-center gap-2">
              <Badge variant="outline" className="text-status-warning border-status-warning/30">
                <Clock className="h-3 w-3 mr-1" />
                In Development
              </Badge>
              <Badge variant="outline" className="text-status-info border-status-info/30">
                <AlertTriangle className="h-3 w-3 mr-1" />
                High Priority
              </Badge>
            </div>
            <p className="text-body-small text-text-secondary max-w-2xl mx-auto">
              Our development team is working hard to bring you comprehensive {title.toLowerCase()} functionality. 
              This feature will be available in an upcoming release.
            </p>
          </CardContent>
        </Card>

        {expectedFeatures.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-primary" />
                Planned Features
              </CardTitle>
              <CardDescription>
                Here's what you can expect when this page is ready
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {expectedFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
                    <span className="text-body-small">{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <h3 className="admin-card-title font-semibold text-blue-900">Need This Feature Urgently?</h3>
              <p className="text-blue-700 text-body-small">
                Contact our development team if you need priority access to this functionality.
              </p>
              <div className="flex justify-center gap-3">
                <Button variant="outline" size="sm" className="admin-button border-blue-300 text-blue-700 hover:bg-blue-100">
                  Contact Support
                </Button>
                <Button variant="outline" size="sm" className="admin-button border-blue-300 text-blue-700 hover:bg-blue-100">
                  View Roadmap
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-body-small text-muted-foreground">
          <p>Check back soon for updates, or contact support for more information about release timelines.</p>
        </div>
      </div>
    </div>
  );
};

export default ComingSoon;