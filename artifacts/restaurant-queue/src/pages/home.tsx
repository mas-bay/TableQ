import { useRef, useState } from "react";
import { useGetQueueSummary, useJoinQueue } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Users, Clock, ArrowRight, CheckCircle2, Printer, Phone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatWaitTime } from "@/lib/utils";
import type { QueueSummary, QueueEntry } from "@workspace/api-client-react/src/generated/api.schemas";
import { format } from "date-fns";

function getStatusInfo(count: number, available: boolean) {
  if (!available) return { color: "destructive" as const, label: "Unavailable" };
  if (count === 0) return { color: "success" as const, label: "Available Now" };
  if (count <= 3) return { color: "success" as const, label: "Short Wait" };
  if (count <= 6) return { color: "warning" as const, label: "Moderate Wait" };
  return { color: "destructive" as const, label: "Long Wait" };
}

export default function Home() {
  const { data: summaries = [], isLoading } = useGetQueueSummary();
  const [selectedTable, setSelectedTable] = useState<QueueSummary | null>(null);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative pt-20 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
            alt="Elegant restaurant interior"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 text-accent-foreground text-sm font-medium mb-4"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Live Queue Status
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl font-display font-bold text-foreground"
          >
            Reserve your table <br className="hidden sm:block" />
            <span className="text-primary">before you arrive.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Join the waitlist from anywhere. We'll let you know when your table is ready.
          </motion.p>
        </div>
      </section>

      {/* Tables Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 relative z-10 -mt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {summaries.map((summary, index) => {
                const status = getStatusInfo(summary.waitingCount, summary.isAvailable);
                return (
                  <motion.div
                    key={summary.tableTypeId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="h-full flex flex-col hover:shadow-xl hover:border-primary/20 transition-all duration-300">
                      <CardHeader className="pb-4">
                        <div className="flex justify-between items-start mb-2">
                          <Badge variant={status.color} className="px-3 py-1 text-sm">
                            {status.label}
                          </Badge>
                          <div className="flex items-center text-muted-foreground text-sm font-medium">
                            <Users className="w-4 h-4 mr-1" />
                            Up to {summary.capacity}
                          </div>
                        </div>
                        <CardTitle className="text-2xl">{summary.tableTypeName}</CardTitle>
                      </CardHeader>
                      <CardContent className="flex-1 flex flex-col justify-center">
                        <div className="grid grid-cols-2 gap-4 bg-muted/50 rounded-xl p-4 mb-6">
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Waiting</p>
                            <p className="text-3xl font-display font-bold text-foreground">
                              {summary.waitingCount}
                              <span className="text-base font-sans font-normal text-muted-foreground ml-1">parties</span>
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Est. Wait</p>
                            <div className="flex items-center">
                              <Clock className="w-5 h-5 text-primary mr-2" />
                              <p className="text-xl font-semibold text-foreground">
                                {formatWaitTime(summary.estimatedWaitMinutes)}
                              </p>
                            </div>
                          </div>
                        </div>
                        <Button
                          size="lg"
                          className="w-full group"
                          disabled={!summary.isAvailable}
                          onClick={() => setSelectedTable(summary)}
                        >
                          Join Queue
                          <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {selectedTable && (
        <JoinQueueModal
          tableType={selectedTable}
          onClose={() => setSelectedTable(null)}
        />
      )}
    </div>
  );
}

function JoinQueueModal({ tableType, onClose }: { tableType: QueueSummary; onClose: () => void }) {
  const queryClient = useQueryClient();
  const joinMutation = useJoinQueue();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [partySize, setPartySize] = useState("2");
  const [ticket, setTicket] = useState<QueueEntry | null>(null);
  const ticketRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    joinMutation.mutate(
      {
        data: {
          tableTypeId: tableType.tableTypeId,
          partySize: parseInt(partySize, 10),
          customerName: name.trim() || undefined,
          phoneNumber: phone.trim() || undefined,
        },
      },
      {
        onSuccess: (result) => {
          setTicket(result);
          queryClient.invalidateQueries({ queryKey: ["/api/queues"] });
          queryClient.invalidateQueries({ queryKey: ["/api/queues/summary"] });
        },
      }
    );
  };

  const handlePrint = () => {
    if (!ticketRef.current) return;
    const printWindow = window.open("", "_blank", "width=400,height=600");
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Queue Ticket</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #1a1a1a; }
            .ticket { max-width: 360px; margin: 0 auto; padding: 32px 24px; }
            .header { text-align: center; border-bottom: 2px dashed #e5e5e5; padding-bottom: 20px; margin-bottom: 20px; }
            .logo { font-size: 28px; font-weight: 800; color: #c2410c; letter-spacing: -1px; }
            .subtitle { font-size: 12px; color: #888; margin-top: 4px; text-transform: uppercase; letter-spacing: 1px; }
            .queue-number { text-align: center; margin: 24px 0; }
            .number-label { font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 8px; }
            .number { font-size: 88px; font-weight: 900; color: #c2410c; line-height: 1; }
            .details { background: #fafafa; border-radius: 12px; padding: 16px; margin: 20px 0; }
            .row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
            .row:last-child { border-bottom: none; }
            .label { font-size: 12px; color: #888; }
            .value { font-size: 13px; font-weight: 600; color: #1a1a1a; }
            .footer { text-align: center; margin-top: 24px; padding-top: 20px; border-top: 2px dashed #e5e5e5; }
            .footer-text { font-size: 12px; color: #888; line-height: 1.6; }
            .barcode { margin-top: 16px; text-align: center; font-size: 10px; color: #ccc; letter-spacing: 4px; }
            @media print {
              body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          ${ticketRef.current.innerHTML}
          <script>window.onload = function() { window.print(); window.close(); }<\/script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {ticket ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="py-2"
          >
            {/* Screen confirmation */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-success" />
              </div>
              <h2 className="text-2xl font-display font-bold">You're in the queue!</h2>
              <p className="text-muted-foreground text-sm mt-1">Please keep your ticket handy.</p>
            </div>

            {/* Printable Ticket */}
            <div ref={ticketRef}>
              <div className="ticket" style={{ maxWidth: "360px", margin: "0 auto", padding: "32px 24px" }}>
                <div className="header" style={{ textAlign: "center", borderBottom: "2px dashed #e5e5e5", paddingBottom: "20px", marginBottom: "20px" }}>
                  <div className="logo" style={{ fontSize: "28px", fontWeight: 800, color: "#c2410c", letterSpacing: "-1px" }}>TableQ</div>
                  <div className="subtitle" style={{ fontSize: "12px", color: "#888", marginTop: "4px", textTransform: "uppercase", letterSpacing: "1px" }}>Queue Ticket</div>
                </div>

                <div className="queue-number" style={{ textAlign: "center", margin: "24px 0" }}>
                  <div className="number-label" style={{ fontSize: "11px", color: "#888", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "8px" }}>Your Number</div>
                  <div className="number" style={{ fontSize: "88px", fontWeight: 900, color: "#c2410c", lineHeight: 1 }}>#{ticket.queueNumber}</div>
                </div>

                <div className="details" style={{ background: "#fafafa", borderRadius: "12px", padding: "16px", margin: "20px 0" }}>
                  <div className="row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f0f0f0" }}>
                    <span className="label" style={{ fontSize: "12px", color: "#888" }}>Table Type</span>
                    <span className="value" style={{ fontSize: "13px", fontWeight: 600 }}>{tableType.tableTypeName}</span>
                  </div>
                  <div className="row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f0f0f0" }}>
                    <span className="label" style={{ fontSize: "12px", color: "#888" }}>Party Size</span>
                    <span className="value" style={{ fontSize: "13px", fontWeight: 600 }}>{ticket.partySize} {ticket.partySize === 1 ? "person" : "people"}</span>
                  </div>
                  {ticket.customerName && (
                    <div className="row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f0f0f0" }}>
                      <span className="label" style={{ fontSize: "12px", color: "#888" }}>Name</span>
                      <span className="value" style={{ fontSize: "13px", fontWeight: 600 }}>{ticket.customerName}</span>
                    </div>
                  )}
                  {ticket.phoneNumber && (
                    <div className="row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f0f0f0" }}>
                      <span className="label" style={{ fontSize: "12px", color: "#888" }}>Phone</span>
                      <span className="value" style={{ fontSize: "13px", fontWeight: 600 }}>{ticket.phoneNumber}</span>
                    </div>
                  )}
                  <div className="row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f0f0f0" }}>
                    <span className="label" style={{ fontSize: "12px", color: "#888" }}>Joined At</span>
                    <span className="value" style={{ fontSize: "13px", fontWeight: 600 }}>{format(new Date(ticket.createdAt), "dd MMM yyyy, hh:mm a")}</span>
                  </div>
                  <div className="row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0" }}>
                    <span className="label" style={{ fontSize: "12px", color: "#888" }}>Est. Wait</span>
                    <span className="value" style={{ fontSize: "13px", fontWeight: 600 }}>{formatWaitTime(tableType.estimatedWaitMinutes + tableType.avgServiceMinutes)}</span>
                  </div>
                </div>

                <div className="footer" style={{ textAlign: "center", marginTop: "24px", paddingTop: "20px", borderTop: "2px dashed #e5e5e5" }}>
                  <div className="footer-text" style={{ fontSize: "12px", color: "#888", lineHeight: 1.6 }}>
                    Please stay nearby and listen for<br />your number to be called.<br />
                    <strong style={{ color: "#c2410c" }}>Thank you for your patience!</strong>
                  </div>
                  <div className="barcode" style={{ marginTop: "16px", fontSize: "10px", color: "#ccc", letterSpacing: "4px" }}>
                    |||  {String(ticket.id).padStart(6, "0")}  |||
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <Button variant="outline" size="lg" className="flex-1" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-2" />
                Print Ticket
              </Button>
              <Button size="lg" className="flex-1" onClick={onClose}>
                Done
              </Button>
            </div>
          </motion.div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Join {tableType.tableTypeName} Queue</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-5 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Name <span className="text-muted-foreground">(Optional)</span></label>
                <Input
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" />
                  Phone Number <span className="text-muted-foreground">(Optional)</span>
                </label>
                <Input
                  type="tel"
                  placeholder="e.g. +1 555 000 1234"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Party Size</label>
                <div className="grid grid-cols-5 gap-2">
                  {Array.from({ length: Math.min(tableType.capacity, 10) }).map((_, i) => {
                    const size = String(i + 1);
                    const isSelected = partySize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setPartySize(size)}
                        className={`h-12 rounded-xl text-lg font-medium transition-all ${
                          isSelected
                            ? "bg-primary text-primary-foreground shadow-md"
                            : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full mt-4"
                disabled={joinMutation.isPending}
              >
                {joinMutation.isPending ? "Joining..." : "Confirm & Get Number"}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
