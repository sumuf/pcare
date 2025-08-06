import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Plus, 
  Search, 
  Receipt, 
  Edit, 
  Trash2,
  Eye,
  Download,
  Printer,
  FileText
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Invoices() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewInvoice, setViewInvoice] = useState<any>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: invoices, isLoading } = useQuery({
    queryKey: ["/api/invoices"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/invoices/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      toast({
        title: "Success",
        description: "Invoice deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleViewInvoice = async (invoiceId: string) => {
    try {
      const response = await fetch(`/api/invoices/${invoiceId}`, {
        credentials: "include",
      });
      if (response.ok) {
        const invoice = await response.json();
        setViewInvoice(invoice);
        setIsViewDialogOpen(true);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load invoice details",
        variant: "destructive",
      });
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    toast({
      title: "PDF Download",
      description: "Use your browser's print dialog to save as PDF",
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: "bg-gray-100 text-gray-800",
      pending: "bg-yellow-100 text-yellow-800",
      paid: "bg-green-100 text-green-800",
      overdue: "bg-red-100 text-red-800",
      cancelled: "bg-red-100 text-red-800",
    } as const;

    return (
      <Badge className={statusConfig[status as keyof typeof statusConfig] || statusConfig.draft}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  const filteredInvoices = invoices?.filter((invoice: any) =>
    invoice.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    invoice.patient?.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    invoice.patient?.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    invoice.patient?.patientId?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Invoice Management</h1>
          <p className="text-gray-600">Create and manage patient invoices</p>
        </div>
        
        <div className="flex gap-3">
          <Button 
            onClick={() => setLocation("/invoices/create")}
            className="bg-primary hover:bg-primary/90"
          >
            <FileText className="w-4 h-4 mr-2" />
            Create Invoice
          </Button>
        </div>
      </div>

      {/* Invoice List */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">All Invoices</h2>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search invoices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                </div>
              </div>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No invoices found</h3>
              <p className="text-gray-500 mb-4">
                {searchQuery ? "No invoices match your search criteria." : "Get started by creating your first invoice."}
              </p>
              <Button onClick={() => setLocation("/invoices/create")}>
                <Plus className="w-4 h-4 mr-2" />
                Create First Invoice
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice: any) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">
                      {invoice.invoiceNumber}
                    </TableCell>
                    <TableCell>
                      {invoice.patient ? (
                        <div>
                          <div className="font-medium">
                            {invoice.patient.firstName} {invoice.patient.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {invoice.patient.patientId}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400">No patient</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {new Date(invoice.issueDate).toLocaleDateString()}
                      </div>
                      {invoice.dueDate && (
                        <div className="text-xs text-gray-500">
                          Due: {new Date(invoice.dueDate).toLocaleDateString()}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        ${parseFloat(invoice.totalAmount).toFixed(2)}
                      </div>
                      {invoice.taxAmount && (
                        <div className="text-xs text-gray-500">
                          Tax: ${parseFloat(invoice.taxAmount).toFixed(2)}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(invoice.status)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewInvoice(invoice.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteMutation.mutate(invoice.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* View Invoice Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
            <DialogDescription>
              Complete invoice information and items
            </DialogDescription>
          </DialogHeader>
          
          {viewInvoice && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Invoice Information</h3>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Number:</span> {viewInvoice.invoiceNumber}</p>
                    <p><span className="font-medium">Issue Date:</span> {new Date(viewInvoice.issueDate).toLocaleDateString()}</p>
                    {viewInvoice.dueDate && (
                      <p><span className="font-medium">Due Date:</span> {new Date(viewInvoice.dueDate).toLocaleDateString()}</p>
                    )}
                    <p><span className="font-medium">Status:</span> {getStatusBadge(viewInvoice.status)}</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-2">Patient Information</h3>
                  {viewInvoice.patient ? (
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Name:</span> {viewInvoice.patient.firstName} {viewInvoice.patient.lastName}</p>
                      <p><span className="font-medium">Patient ID:</span> {viewInvoice.patient.patientId}</p>
                      {viewInvoice.patient.email && (
                        <p><span className="font-medium">Email:</span> {viewInvoice.patient.email}</p>
                      )}
                      {viewInvoice.patient.phone && (
                        <p><span className="font-medium">Phone:</span> {viewInvoice.patient.phone}</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No patient information available</p>
                  )}
                </div>
              </div>

              {viewInvoice.items && viewInvoice.items.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Invoice Items</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medication</TableHead>
                        <TableHead className="text-center">Quantity</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Total Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {viewInvoice.items.map((item: any, index: number) => (
                        <TableRow key={index}>
                          <TableCell>
                            <div className="font-medium">
                              {item.medication?.name || 'Unknown Medication'}
                            </div>
                            {item.medication?.strength && (
                              <div className="text-sm text-gray-500">
                                {item.medication.strength}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {item.quantity}
                          </TableCell>
                          <TableCell className="text-right">
                            ${parseFloat(item.unitPrice).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            ${parseFloat(item.totalPrice).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              <div className="border-t pt-4">
                <div className="flex justify-end">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal:</span>
                      <span>${(parseFloat(viewInvoice.totalAmount) - parseFloat(viewInvoice.taxAmount || '0') + parseFloat(viewInvoice.discountAmount || '0')).toFixed(2)}</span>
                    </div>
                    {viewInvoice.discountAmount && parseFloat(viewInvoice.discountAmount) > 0 && (
                      <div className="flex justify-between text-sm">
                        <span>Discount:</span>
                        <span className="text-red-600">-${parseFloat(viewInvoice.discountAmount).toFixed(2)}</span>
                      </div>
                    )}
                    {viewInvoice.taxAmount && parseFloat(viewInvoice.taxAmount) > 0 && (
                      <div className="flex justify-between text-sm">
                        <span>Tax:</span>
                        <span>${parseFloat(viewInvoice.taxAmount).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-semibold text-lg border-t pt-2">
                      <span>Total:</span>
                      <span>${parseFloat(viewInvoice.totalAmount).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={handlePrintInvoice}>
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
                <Button variant="outline" onClick={handleDownloadPDF}>
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}