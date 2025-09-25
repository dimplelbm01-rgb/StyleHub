import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import {
  Plus,
  Activity,
  CheckCircle,
  XCircle,
  Zap,
  Settings,
  Trash2,
  Play,
  Pause,
  AlertTriangle,
  Clock,
  TrendingUp,
  ArrowUp,
  Link,
} from 'lucide-react';

// Types based on the schema
interface MakeIntegration {
  id: number;
  name: string;
  webhookUrl: string;
  secretKey?: string;
  triggerEvents: string[];
  description?: string;
  isActive: boolean;
  lastTriggered?: string;
  settings?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

interface MakeExecutionLog {
  id: number;
  automationId: number;
  status: 'success' | 'failed' | 'pending';
  payload?: Record<string, any>;
  response?: Record<string, any>;
  errorMessage?: string;
  executedAt: string;
}

// Integration Form Component
const IntegrationForm: React.FC<{ 
  integration?: MakeIntegration; 
  onClose: () => void; 
}> = ({ integration, onClose }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    name: integration?.name || '',
    webhookUrl: integration?.webhookUrl || '',
    secretKey: integration?.secretKey || '',
    description: integration?.description || '',
    triggerEvents: integration?.triggerEvents || [],
    isActive: integration?.isActive !== undefined ? integration.isActive : true,
  });

  const [selectedEvent, setSelectedEvent] = useState('');

  const triggerEventOptions = [
    { value: 'order.created', label: 'Order Created' },
    { value: 'payment.received', label: 'Payment Received' },
    { value: 'payment.failed', label: 'Payment Failed' },
    { value: 'refund.processed', label: 'Refund Processed' },
    { value: 'vendor.payout', label: 'Vendor Payout' },
    { value: 'inventory.low', label: 'Low Stock Alert' },
    { value: 'product.approved', label: 'Product Approved' },
    { value: 'user.registered', label: 'User Registered' },
    { value: 'commission.calculated', label: 'Commission Calculated' },
  ];

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/admin/make-integrations', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/make-integrations'] });
      toast({ title: 'Integration created successfully' });
      onClose();
    },
    onError: () => {
      toast({ title: 'Failed to create integration', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => apiRequest('PUT', `/api/admin/make-integrations/${integration?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/make-integrations'] });
      toast({ title: 'Integration updated successfully' });
      onClose();
    },
    onError: () => {
      toast({ title: 'Failed to update integration', variant: 'destructive' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.webhookUrl) {
      toast({ title: 'Name and webhook URL are required', variant: 'destructive' });
      return;
    }

    const submitData = {
      name: formData.name,
      webhookUrl: formData.webhookUrl,
      secretKey: formData.secretKey || undefined,
      description: formData.description || undefined,
      triggerEvents: formData.triggerEvents,
      isActive: formData.isActive,
    };

    if (integration) {
      updateMutation.mutate(submitData);
    } else {
      createMutation.mutate(submitData);
    }
  };

  const addTriggerEvent = () => {
    if (selectedEvent && !formData.triggerEvents.includes(selectedEvent)) {
      setFormData(prev => ({
        ...prev,
        triggerEvents: [...prev.triggerEvents, selectedEvent]
      }));
      setSelectedEvent('');
    }
  };

  const removeTriggerEvent = (event: string) => {
    setFormData(prev => ({
      ...prev,
      triggerEvents: prev.triggerEvents.filter(e => e !== event)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Integration Name *</Label>
        <Input
          id="name"
          placeholder="Payment Processing Automation"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="webhookUrl">Webhook URL *</Label>
        <Input
          id="webhookUrl"
          placeholder="https://hook.eu1.make.com/xyz..."
          value={formData.webhookUrl}
          onChange={(e) => setFormData(prev => ({ ...prev, webhookUrl: e.target.value }))}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="secretKey">Secret Key</Label>
        <Input
          id="secretKey"
          type="password"
          placeholder="Enter secret key for verification"
          value={formData.secretKey}
          onChange={(e) => setFormData(prev => ({ ...prev, secretKey: e.target.value }))}
        />
      </div>

      <div className="space-y-2">
        <Label>Trigger Events</Label>
        <div className="flex gap-2">
          <Select value={selectedEvent} onValueChange={setSelectedEvent}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Select trigger events" />
            </SelectTrigger>
            <SelectContent>
              {triggerEventOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="button" onClick={addTriggerEvent} disabled={!selectedEvent}>
            Add
          </Button>
        </div>
        
        {formData.triggerEvents.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.triggerEvents.map((event) => (
              <Badge key={event} variant="secondary" className="flex items-center gap-1">
                {triggerEventOptions.find(opt => opt.value === event)?.label || event}
                <button
                  type="button"
                  onClick={() => removeTriggerEvent(event)}
                  className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                >
                  <XCircle className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Describe what this automation does..."
          rows={3}
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="isActive"
          checked={formData.isActive}
          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
        />
        <Label htmlFor="isActive">Active Integration</Label>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={createMutation.isPending || updateMutation.isPending}
        >
          {createMutation.isPending || updateMutation.isPending 
            ? 'Saving...' 
            : integration ? 'Update Integration' : 'Create Integration'
          }
        </Button>
      </DialogFooter>
    </form>
  );
};

// Integration Card Component
const IntegrationCard: React.FC<{ integration: MakeIntegration }> = ({ integration }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const toggleMutation = useMutation({
    mutationFn: () => apiRequest('PUT', `/api/admin/make-integrations/${integration.id}`, { isActive: !integration.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/make-integrations'] });
      toast({ 
        title: `Integration ${!integration.isActive ? 'activated' : 'deactivated'}` 
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiRequest('DELETE', `/api/admin/make-integrations/${integration.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/make-integrations'] });
      toast({ title: 'Integration deleted successfully' });
    },
  });

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <div className={`w-3 h-3 rounded-full mt-2 ${
              integration.isActive ? 'bg-green-500' : 'bg-gray-300'
            }`} />
            <div className="flex-1">
              <h4 className="font-semibold text-lg">{integration.name}</h4>
              {integration.description && (
                <p className="text-sm text-muted-foreground mt-1">
                  {integration.description}
                </p>
              )}
              <div className="flex flex-wrap gap-1 mt-3">
                {integration.triggerEvents?.map((event) => (
                  <Badge key={event} variant="outline" className="text-xs">
                    {event.replace('.', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                <span>Created: {new Date(integration.createdAt).toLocaleDateString()}</span>
                {integration.lastTriggered && (
                  <span>Last run: {new Date(integration.lastTriggered).toLocaleString()}</span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge variant={integration.isActive ? "default" : "secondary"}>
              {integration.isActive ? "Active" : "Inactive"}
            </Badge>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => toggleMutation.mutate()}
              disabled={toggleMutation.isPending}
            >
              {integration.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Edit Integration</DialogTitle>
                  <DialogDescription>
                    Update your Make.com integration settings
                  </DialogDescription>
                </DialogHeader>
                <IntegrationForm 
                  integration={integration} 
                  onClose={() => setIsEditDialogOpen(false)} 
                />
              </DialogContent>
            </Dialog>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Execution Log Card Component
const ExecutionLogCard: React.FC<{ execution: MakeExecutionLog }> = ({ execution }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const statusConfig = {
    success: { color: 'bg-green-500', badge: 'default', icon: CheckCircle },
    failed: { color: 'bg-red-500', badge: 'destructive', icon: XCircle },
    pending: { color: 'bg-yellow-500', badge: 'secondary', icon: Clock },
  };

  const config = statusConfig[execution.status] || statusConfig.pending;
  const StatusIcon = config.icon;

  return (
    <Card className="hover:shadow-sm transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-2 h-2 rounded-full ${config.color}`} />
            <div>
              <p className="text-sm font-medium">Automation #{execution.automationId}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(execution.executedAt).toLocaleString()}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Badge variant={config.badge as any}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {execution.status}
            </Badge>
            
            {(execution.payload || execution.response || execution.errorMessage) && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? 'Hide' : 'Details'}
              </Button>
            )}
          </div>
        </div>
        
        {isExpanded && (
          <div className="mt-4 space-y-3 border-t pt-3">
            {execution.errorMessage && (
              <div>
                <Label className="text-xs font-medium text-red-600">Error Message</Label>
                <p className="text-sm text-red-700 bg-red-50 p-2 rounded mt-1">
                  {execution.errorMessage}
                </p>
              </div>
            )}
            
            {execution.payload && (
              <div>
                <Label className="text-xs font-medium">Payload</Label>
                <pre className="text-xs bg-gray-50 p-2 rounded mt-1 overflow-auto max-h-32">
                  {JSON.stringify(execution.payload, null, 2)}
                </pre>
              </div>
            )}
            
            {execution.response && (
              <div>
                <Label className="text-xs font-medium">Response</Label>
                <pre className="text-xs bg-gray-50 p-2 rounded mt-1 overflow-auto max-h-32">
                  {JSON.stringify(execution.response, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Main Make Integration System Component
const MakeIntegrationSystem: React.FC = () => {
  const [isIntegrationDialogOpen, setIsIntegrationDialogOpen] = useState(false);

  const { data: integrations = [], isLoading: isIntegrationsLoading } = useQuery<MakeIntegration[]>({
    queryKey: ['/api/admin/make-integrations']
  });

  const { data: executions = [], isLoading: isExecutionsLoading } = useQuery<MakeExecutionLog[]>({
    queryKey: ['/api/admin/make-executions']
  });

  // Dynamic statistics calculations
  const stats = useMemo(() => {
    const activeCount = integrations.filter(i => i.isActive).length;
    const todayExecutions = executions.filter(e => 
      new Date(e.executedAt).toDateString() === new Date().toDateString()
    ).length;
    const failedCount = executions.filter(e => e.status === 'failed').length;
    const successRate = executions.length > 0 ? 
      Math.round((executions.filter(e => e.status === 'success').length / executions.length) * 100) : 0;
    
    return { activeCount, todayExecutions, failedCount, successRate };
  }, [integrations, executions]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Make.com Automations</h3>
          <p className="text-sm text-muted-foreground">
            Automate financial workflows and data processing
          </p>
        </div>
        <Dialog open={isIntegrationDialogOpen} onOpenChange={setIsIntegrationDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Integration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Make.com Integration</DialogTitle>
              <DialogDescription>
                Set up a new automation workflow for financial processes
              </DialogDescription>
            </DialogHeader>
            <IntegrationForm onClose={() => setIsIntegrationDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Real-time Monitoring Dashboard */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="rounded-md bg-blue-50 p-3">
                <Link className="h-4 w-4 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Active Integrations</p>
                <p className="text-2xl font-bold">{stats.activeCount}</p>
                <div className="flex items-center gap-1 text-green-600 text-xs mt-1">
                  <CheckCircle className="h-3 w-3" /> Live data
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="rounded-md bg-green-50 p-3">
                <Activity className="h-4 w-4 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                <p className="text-2xl font-bold">{stats.successRate}%</p>
                <div className="flex items-center gap-1 text-green-600 text-xs mt-1">
                  <ArrowUp className="h-3 w-3" /> Real-time
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="rounded-md bg-purple-50 p-3">
                <Zap className="h-4 w-4 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Today's Executions</p>
                <p className="text-2xl font-bold">{stats.todayExecutions}</p>
                <div className="flex items-center gap-1 text-purple-600 text-xs mt-1">
                  <TrendingUp className="h-3 w-3" /> Live tracking
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="rounded-md bg-red-50 p-3">
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Failed Executions</p>
                <p className="text-2xl font-bold text-red-600">{stats.failedCount}</p>
                <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                  <XCircle className="h-3 w-3" /> Check logs
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integrations Management */}
      <Card>
        <CardHeader>
          <CardTitle>Integration Management</CardTitle>
          <CardDescription>
            Manage your Make.com integrations for automated financial workflows
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isIntegrationsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : integrations.length > 0 ? (
              integrations.map((integration) => (
                <IntegrationCard key={integration.id} integration={integration} />
              ))
            ) : (
              <div className="text-center py-8">
                <div className="mx-auto w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No integrations yet</h3>
                <p className="text-gray-500 mb-4">Create your first Make.com integration to automate financial workflows</p>
                <Button onClick={() => setIsIntegrationDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Integration
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Activity Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Monitor execution logs and performance metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isExecutionsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : executions.length > 0 ? (
              executions.slice(0, 10).map((execution) => (
                <ExecutionLogCard key={execution.id} execution={execution} />
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <div className="mx-auto w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                  <Activity className="h-6 w-6 text-gray-400" />
                </div>
                <p>No activity logs available</p>
                <p className="text-sm mt-1">Execution logs will appear here once integrations start running</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MakeIntegrationSystem;