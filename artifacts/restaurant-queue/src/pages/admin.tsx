import { useState, useEffect } from "react";
import { 
  useGetQueueSummary, 
  useListQueues, 
  useUpdateTableType,
  useCallQueue,
  useCallNextQueue,
  useSkipQueue,
  useRemoveQueue
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Megaphone, Ban, Check, ShieldAlert, SkipForward, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatWaitTime } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (localStorage.getItem("admin_auth") === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "admin123") {
      localStorage.setItem("admin_auth", "true");
      setIsAuthenticated(true);
    } else {
      alert("Incorrect password");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center pb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Admin Access</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input 
                type="password" 
                placeholder="Enter admin password..." 
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoFocus
              />
              <Button type="submit" className="w-full" size="lg">
                Login
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <AdminContent />;
}

function AdminContent() {
  const queryClient = useQueryClient();
  const { data: summaries = [] } = useGetQueueSummary();
  const { data: queues = [] } = useListQueues({ status: "waiting" }); // Only show waiting by default for main view
  
  const updateTableMutation = useUpdateTableType();
  const callNextMutation = useCallNextQueue();
  const callMutation = useCallQueue();
  const skipMutation = useSkipQueue();
  const removeMutation = useRemoveQueue();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/queues"] });
    queryClient.invalidateQueries({ queryKey: ["/api/queues/summary"] });
    queryClient.invalidateQueries({ queryKey: ["/api/table-types"] });
  };

  const handleToggleAvailability = (id: number, current: boolean) => {
    updateTableMutation.mutate(
      { id, data: { isAvailable: !current } },
      { onSuccess: invalidateAll }
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Queue Control</h1>
          <p className="text-muted-foreground mt-1">Manage waiting lists and table availability.</p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => {
            localStorage.removeItem("admin_auth");
            window.location.reload();
          }}
        >
          Logout
        </Button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {summaries.map(summary => (
          <Card key={summary.tableTypeId} className="relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-1.5 h-full ${summary.isAvailable ? 'bg-success' : 'bg-muted'}`} />
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{summary.tableTypeName}</h3>
                  <p className="text-sm text-muted-foreground">{summary.waitingCount} waiting</p>
                </div>
                <Button 
                  variant={summary.isAvailable ? "outline" : "secondary"} 
                  size="sm"
                  onClick={() => handleToggleAvailability(summary.tableTypeId, summary.isAvailable)}
                >
                  {summary.isAvailable ? "Open" : "Closed"}
                </Button>
              </div>
              <Button 
                className="w-full" 
                variant="default"
                disabled={summary.waitingCount === 0 || callNextMutation.isPending}
                onClick={() => {
                  callNextMutation.mutate({ tableTypeId: summary.tableTypeId }, { onSuccess: invalidateAll });
                }}
              >
                <Megaphone className="w-4 h-4 mr-2" />
                Call Next #{summary.currentlyCalledNumber ? summary.currentlyCalledNumber + 1 : "?"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Queue List */}
      <Card>
        <CardHeader>
          <CardTitle>Currently Waiting</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-y">
              <tr>
                <th className="px-6 py-4 font-medium">Queue #</th>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Phone</th>
                <th className="px-6 py-4 font-medium">Party Size</th>
                <th className="px-6 py-4 font-medium">Table Type</th>
                <th className="px-6 py-4 font-medium">Waiting Since</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {queues.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                    No one is currently waiting.
                  </td>
                </tr>
              ) : (
                queues.map((q) => {
                  const typeName = summaries.find(s => s.tableTypeId === q.tableTypeId)?.tableTypeName || "Unknown";
                  return (
                    <tr key={q.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary font-display font-bold text-lg">
                          {q.queueNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-foreground">
                        {q.customerName || <span className="text-muted-foreground italic">Walk-in</span>}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {q.phoneNumber || <span className="italic">—</span>}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline">{q.partySize} pax</Badge>
                      </td>
                      <td className="px-6 py-4">{typeName}</td>
                      <td className="px-6 py-4 text-muted-foreground flex items-center">
                        <Clock className="w-4 h-4 mr-2" />
                        {formatDistanceToNow(new Date(q.createdAt))} ago
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="bg-success/10 text-success hover:bg-success hover:text-success-foreground border-transparent"
                            onClick={() => callMutation.mutate({ id: q.id }, { onSuccess: invalidateAll })}
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="bg-warning/10 text-warning hover:bg-warning hover:text-warning-foreground border-transparent"
                            onClick={() => skipMutation.mutate({ id: q.id }, { onSuccess: invalidateAll })}
                          >
                            <SkipForward className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground border-transparent"
                            onClick={() => removeMutation.mutate({ id: q.id }, { onSuccess: invalidateAll })}
                          >
                            <Ban className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
