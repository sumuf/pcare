import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { 
  Plus, 
  Search, 
  Receipt, 
  Edit, 
  Trash2,
  Eye,
  Download,
  Printer,
  Minus,
  DollarSign,
  FileText
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const invoiceItemSchema = z.object({
  medicationId: z.string().min(1, "Medication is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  unitPrice: z.string().min(1, "Unit price is required"),
  totalPrice: z.string().min(1, "Total price is required"),
});

const invoiceSchema = z.object({
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  patientId: z.string().min(1, "Patient is required"),
  totalAmount: z.string().min(1, "Total amount is required"),
  taxAmount: z.string().default("0"),
  discountAmount: z.string().default("0"),
  status: z.enum(["draft", "pending", "paid", "overdue", "cancelled"]),
  issueDate: z.string().min(1, "Issue date is required"),
  dueDate: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
});

type InvoiceFormData = z.infer<typeof invoiceSchema>;

export default function Invoices() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [viewInvoice, setViewInvoice] = useState<any>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: invoices, isLoading } = useQuery({
    queryKey: ["/api/invoices"],
  });

  const { data: patients } = useQuery({
    queryKey: ["/api/patients"],
  });

  const { data: medications } = useQuery({
    queryKey: ["/api/medications"],
  });

  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      invoiceNumber: "",
      patientId: "",
      totalAmount: "0",
      taxAmount: "0",
      discountAmount: "0",
      status: "draft",
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: "",
      notes: "",
      items: [{ medicationId: "", quantity: 1, unitPrice: "0", totalPrice: "0" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const createMutation = useMutation({
    mutationFn: async (data: InvoiceFormData) => {
      // Transform data - let the server handle date conversion
      const transformedData = {
        ...data,
        createdBy: user?.id || ""
      };
      await apiRequest("POST", "/api/invoices", transformedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      toast({
        title: "Success",
        description: "Invoice created successfully",
      });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InvoiceFormData> }) => {
      await apiRequest("PUT", `/api/invoices/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      toast({
        title: "Success",
        description: "Invoice updated successfully",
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

  const onSubmit = (data: InvoiceFormData) => {
    createMutation.mutate(data);
  };

  const calculateItemTotal = (index: number) => {
    const quantity = form.watch(`items.${index}.quantity`);
    const unitPrice = parseFloat(form.watch(`items.${index}.unitPrice`) || "0");
    const total = quantity * unitPrice;
    form.setValue(`items.${index}.totalPrice`, total.toFixed(2));
    calculateGrandTotal();
  };

  const calculateGrandTotal = () => {
    const items = form.watch("items");
    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.totalPrice || "0"), 0);
    const discount = parseFloat(form.watch("discountAmount") || "0");
    const tax = parseFloat(form.watch("taxAmount") || "0");
    const total = subtotal - discount + tax;
    form.setValue("totalAmount", total.toFixed(2));
  };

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
    // Create a print-friendly version of the invoice
    const printContent = document.createElement('div');
    printContent.innerHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px;">
          <h1 style="color: #2563eb; margin: 0;">PharmaCare Management System</h1>
          <p style="margin: 5px 0;">Complete Pharmacy Solutions</p>
        </div>
        ${viewInvoice ? `
          <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
            <div>
              <h2 style="color: #333;">Invoice ${viewInvoice.invoiceNumber}</h2>
              <p>Issue Date: ${new Date(viewInvoice.issueDate).toLocaleDateString()}</p>
              ${viewInvoice.dueDate ? `<p>Due Date: ${new Date(viewInvoice.dueDate).toLocaleDateString()}</p>` : ''}
            </div>
            <div style="text-align: right;">
              <div style="background: #f3f4f6; padding: 8px 16px; border-radius: 4px; display: inline-block;">
                Status: ${viewInvoice.status.toUpperCase()}
              </div>
            </div>
          </div>
          <div style="margin-bottom: 20px; padding: 15px; background: #f9fafb; border-radius: 8px;">
            <h3 style="margin-top: 0;">Bill To:</h3>
            <p style="font-weight: bold; margin: 5px 0;">${viewInvoice.patient?.firstName} ${viewInvoice.patient?.lastName}</p>
            <p style="margin: 5px 0;">Patient ID: ${viewInvoice.patient?.patientId}</p>
            ${viewInvoice.patient?.address ? `<p style="margin: 5px 0;">${viewInvoice.patient.address}</p>` : ''}
            ${viewInvoice.patient?.phone ? `<p style="margin: 5px 0;">Phone: ${viewInvoice.patient.phone}</p>` : ''}
          </div>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <thead>
              <tr style="background: #f3f4f6;">
                <th style="border: 1px solid #e5e7eb; padding: 12px; text-align: left;">Medication</th>
                <th style="border: 1px solid #e5e7eb; padding: 12px; text-align: right;">Qty</th>
                <th style="border: 1px solid #e5e7eb; padding: 12px; text-align: right;">Unit Price</th>
                <th style="border: 1px solid #e5e7eb; padding: 12px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${viewInvoice.items?.map((item: any) => `
                <tr>
                  <td style="border: 1px solid #e5e7eb; padding: 12px;">
                    <div style="font-weight: bold;">${item.medication?.name}</div>
                    <div style="color: #6b7280; font-size: 14px;">${item.medication?.strength}</div>
                  </td>
                  <td style="border: 1px solid #e5e7eb; padding: 12px; text-align: right;">${item.quantity}</td>
                  <td style="border: 1px solid #e5e7eb; padding: 12px; text-align: right;">$${parseFloat(item.unitPrice).toFixed(2)}</td>
                  <td style="border: 1px solid #e5e7eb; padding: 12px; text-align: right;">$${parseFloat(item.totalPrice).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div style="display: flex; justify-content: flex-end;">
            <div style="width: 300px;">
              <div style="display: flex; justify-content: space-between; margin: 5px 0;">
                <span>Subtotal:</span>
                <span>$${(parseFloat(viewInvoice.totalAmount) - parseFloat(viewInvoice.taxAmount) + parseFloat(viewInvoice.discountAmount)).toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin: 5px 0;">
                <span>Discount:</span>
                <span>-$${parseFloat(viewInvoice.discountAmount).toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin: 5px 0;">
                <span>Tax:</span>
                <span>$${parseFloat(viewInvoice.taxAmount).toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin: 10px 0; font-weight: bold; font-size: 18px; border-top: 2px solid #333; padding-top: 10px;">
                <span>Total:</span>
                <span>$${parseFloat(viewInvoice.totalAmount).toFixed(2)}</span>
              </div>
            </div>
          </div>
          ${viewInvoice.notes ? `
            <div style="margin-top: 30px;">
              <h3>Notes:</h3>
              <p>${viewInvoice.notes}</p>
            </div>
          ` : ''}
          <div style="margin-top: 40px; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 20px; color: #6b7280;">
            <p>Thank you for choosing PharmaCare Management System</p>
            <p style="font-size: 14px;">This invoice was generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
          </div>
        ` : ''}
      </div>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Invoice ${viewInvoice?.invoiceNumber}</title>
            <style>
              @media print {
                body { margin: 0; }
                .no-print { display: none !important; }
              }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  const handleUpdateStatus = (invoiceId: string, status: string) => {
    updateMutation.mutate({ id: invoiceId, data: { status } });
  };

  const handleDownloadPDF = () => {
    // Simple HTML-to-PDF download using browser's print-to-PDF functionality
    const printContent = document.createElement('div');
    printContent.innerHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px;">
          <h1 style="color: #2563eb; margin: 0;">PharmaCare Management System</h1>
          <p style="margin: 5px 0;">Complete Pharmacy Solutions</p>
        </div>
        ${viewInvoice ? `
          <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
            <div>
              <h2 style="color: #333;">Invoice ${viewInvoice.invoiceNumber}</h2>
              <p>Issue Date: ${new Date(viewInvoice.issueDate).toLocaleDateString()}</p>
              ${viewInvoice.dueDate ? `<p>Due Date: ${new Date(viewInvoice.dueDate).toLocaleDateString()}</p>` : ''}
            </div>
            <div style="text-align: right;">
              <div style="background: #f3f4f6; padding: 8px 16px; border-radius: 4px; display: inline-block;">
                Status: ${viewInvoice.status.toUpperCase()}
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Invoice ${viewInvoice?.invoiceNumber} - Download</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              @media print { body { margin: 0; } }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
            <script>
              window.onload = function() {
                setTimeout(function() {
                  window.print();
                }, 500);
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }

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
    invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    invoice.patient?.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    invoice.patient?.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    invoice.patient?.patientId.toLowerCase().includes(searchQuery.toLowerCase())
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
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                variant="outline"
                onClick={() => form.reset()}
              >
                <Plus className="w-4 h-4 mr-2" />
                Quick Create
              </Button>
            </DialogTrigger>
          </Dialog>
          
          <Button 
            onClick={() => setLocation("/invoices/create")}
            className="bg-primary hover:bg-primary/90"
          >
            <FileText className="w-4 h-4 mr-2" />
            Create Invoice
          </Button>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Invoice</DialogTitle>
            <DialogDescription>
              Create a new invoice by selecting a patient and adding medication items.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <p className="text-sm text-gray-600 mb-4">
                    Use the detailed Create Invoice page for complex invoices or quick create for simple ones.
                  </p>
                </div>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Rest of the content starts here */}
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
                  <FormField
                    control={form.control}
                    name="issueDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Issue Date *</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Due Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="overdue">Overdue</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Invoice Items */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium">Invoice Items</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => append({ medicationId: "", quantity: 1, unitPrice: "0", totalPrice: "0" })}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    {fields.map((field, index) => (
                      <div key={field.id} className="grid grid-cols-12 gap-4 items-end">
                        <div className="col-span-5">
                          <FormField
                            control={form.control}
                            name={`items.${index}.medicationId`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Medication</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select medication" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {medications?.map((medication: any) => (
                                      <SelectItem key={medication.id} value={medication.id}>
                                        {medication.name} {medication.strength}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <div className="col-span-2">
                          <FormField
                            control={form.control}
                            name={`items.${index}.quantity`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Qty</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    {...field}
                                    onChange={(e) => {
                                      field.onChange(parseInt(e.target.value));
                                      calculateItemTotal(index);
                                    }}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <div className="col-span-2">
                          <FormField
                            control={form.control}
                            name={`items.${index}.unitPrice`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Unit Price</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    step="0.01"
                                    {...field}
                                    onChange={(e) => {
                                      field.onChange(e.target.value);
                                      calculateItemTotal(index);
                                    }}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <div className="col-span-2">
                          <FormField
                            control={form.control}
                            name={`items.${index}.totalPrice`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Total</FormLabel>
                                <FormControl>
                                  <Input {...field} readOnly />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <div className="col-span-1">
                          {fields.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => remove(index)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Minus className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Totals */}
                <div className="grid grid-cols-2 gap-8">
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="Additional notes..." />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="discountAmount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Discount</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                {...field}
                                onChange={(e) => {
                                  field.onChange(e.target.value);
                                  calculateGrandTotal();
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="taxAmount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tax</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                {...field}
                                onChange={(e) => {
                                  field.onChange(e.target.value);
                                  calculateGrandTotal();
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="totalAmount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Amount</FormLabel>
                          <FormControl>
                            <Input {...field} readOnly className="font-bold text-lg" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createMutation.isPending}
                    className="bg-primary hover:bg-primary/90"
                  >
                    {createMutation.isPending ? "Creating..." : "Create Invoice"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search invoices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Receipt className="w-5 h-5" />
            <span>Invoices ({filteredInvoices.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading invoices...</div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchQuery ? "No invoices found matching your search" : "No invoices found"}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice: any) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">
                      {invoice.invoiceNumber}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {invoice.patient?.firstName} {invoice.patient?.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {invoice.patient?.patientId}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <DollarSign className="w-4 h-4 mr-1" />
                        {parseFloat(invoice.totalAmount).toFixed(2)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={invoice.status}
                        onValueChange={(value) => handleUpdateStatus(invoice.id, value)}
                      >
                        <SelectTrigger className="w-32">
                          {getStatusBadge(invoice.status)}
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="paid">Paid</SelectItem>
                          <SelectItem value="overdue">Overdue</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      {new Date(invoice.issueDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {invoice.dueDate 
                        ? new Date(invoice.dueDate).toLocaleDateString()
                        : "-"
                      }
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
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
                          onClick={() => handlePrintInvoice()}
                        >
                          <Printer className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteMutation.mutate(invoice.id)}
                          className="text-red-600 hover:text-red-700"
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
        </CardContent>
      </Card>

      {/* Invoice View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
            <DialogDescription>
              View complete invoice details, print, or download as PDF.
            </DialogDescription>
          </DialogHeader>
          
          {viewInvoice && (
            <div className="space-y-6">
              {/* Invoice Header */}
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold">Invoice {viewInvoice.invoiceNumber}</h2>
                  <p className="text-gray-600">Issue Date: {new Date(viewInvoice.issueDate).toLocaleDateString()}</p>
                  {viewInvoice.dueDate && (
                    <p className="text-gray-600">Due Date: {new Date(viewInvoice.dueDate).toLocaleDateString()}</p>
                  )}
                </div>
                <div className="text-right">
                  {getStatusBadge(viewInvoice.status)}
                </div>
              </div>

              {/* Patient Information */}
              <div>
                <h3 className="text-lg font-semibold mb-2">Bill To:</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-medium">
                    {viewInvoice.patient?.firstName} {viewInvoice.patient?.lastName}
                  </p>
                  <p className="text-gray-600">Patient ID: {viewInvoice.patient?.patientId}</p>
                  {viewInvoice.patient?.address && (
                    <p className="text-gray-600">{viewInvoice.patient.address}</p>
                  )}
                  {viewInvoice.patient?.phone && (
                    <p className="text-gray-600">Phone: {viewInvoice.patient.phone}</p>
                  )}
                </div>
              </div>

              {/* Invoice Items */}
              <div>
                <h3 className="text-lg font-semibold mb-2">Items:</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medication</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead>Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {viewInvoice.items?.map((item: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{item.medication?.name}</div>
                            <div className="text-sm text-gray-500">
                              {item.medication?.strength}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>${parseFloat(item.unitPrice).toFixed(2)}</TableCell>
                        <TableCell>${parseFloat(item.totalPrice).toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${(parseFloat(viewInvoice.totalAmount) - parseFloat(viewInvoice.taxAmount) + parseFloat(viewInvoice.discountAmount)).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount:</span>
                    <span>-${parseFloat(viewInvoice.discountAmount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax:</span>
                    <span>${parseFloat(viewInvoice.taxAmount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Total:</span>
                    <span>${parseFloat(viewInvoice.totalAmount).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {viewInvoice.notes && (
                <div>
                  <h3 className="text-lg font-semibold mb-2">Notes:</h3>
                  <p className="text-gray-600">{viewInvoice.notes}</p>
                </div>
              )}

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={handlePrintInvoice}>
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => handleDownloadPDF()}
                >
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
