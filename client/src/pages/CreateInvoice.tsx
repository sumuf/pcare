
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  FileText, 
  User, 
  Building, 
  Calendar,
  Save,
  RefreshCw,
  Calculator,
  Settings,
  Download,
  Printer
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

interface InvoiceItem {
  medicationId: string;
  medicationName: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
}

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  dateOfBirth: string;
}

interface Medication {
  id: string;
  name: string;
  strength: string;
  dosageForm: string;
  price: number;
  stockQuantity: number;
}

export default function CreateInvoice() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [invoiceData, setInvoiceData] = useState({
    patientId: "",
    issueDate: format(new Date(), "yyyy-MM-dd"),
    dueDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), "yyyy-MM-dd"),
    notes: "Thank you for your purchase. Please consult your doctor or pharmacist for any medication-related questions."
  });
  
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [taxRate, setTaxRate] = useState(8.5);
  const [discountAmount, setDiscountAmount] = useState(0);

  // Fetch patients and medications
  const { data: patients = [] } = useQuery<Patient[]>({ queryKey: ["/api/patients"] });
  const { data: medications = [] } = useQuery<Medication[]>({ queryKey: ["/api/medications"] });

  // Calculate totals
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const totalDiscount = discountAmount + items.reduce((sum, item) => sum + (item.unitPrice * item.quantity * item.discount / 100), 0);
  const taxableAmount = subtotal - totalDiscount;
  const taxAmount = (taxableAmount * taxRate) / 100;
  const finalTotal = taxableAmount + taxAmount;

  // Add new item
  const addItem = () => {
    const newItem: InvoiceItem = {
      medicationId: "",
      medicationName: "",
      description: "",
      quantity: 1,
      unitPrice: 0,
      discount: 0,
      total: 0
    };
    setItems([...items, newItem]);
  };

  // Remove item
  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  // Update item
  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    // If medication is selected, auto-fill details
    if (field === 'medicationId') {
      const medication = medications.find(m => m.id === value);
      if (medication) {
        updatedItems[index].medicationName = medication.name;
        updatedItems[index].description = `${medication.strength} ${medication.dosageForm}`;
        updatedItems[index].unitPrice = medication.price;
      }
    }
    
    // Recalculate total for this item
    const item = updatedItems[index];
    const discountValue = (item.unitPrice * item.quantity * item.discount) / 100;
    updatedItems[index].total = (item.unitPrice * item.quantity) - discountValue;
    
    setItems(updatedItems);
  };

  // Handle patient selection
  const handlePatientSelect = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    setSelectedPatient(patient || null);
    setInvoiceData({ ...invoiceData, patientId });
  };

  // Create invoice mutation
  const createInvoiceMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/invoices", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Invoice created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      setLocation("/invoices");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPatient) {
      toast({
        title: "Error",
        description: "Please select a patient",
        variant: "destructive",
      });
      return;
    }
    
    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one item",
        variant: "destructive",
      });
      return;
    }

    const invoice = {
      ...invoiceData,
      totalAmount: finalTotal,
      taxAmount: taxAmount,
      discountAmount: totalDiscount,
      status: "pending"
    };

    const invoiceItems = items.map(item => ({
      medicationId: item.medicationId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.total
    }));

    createInvoiceMutation.mutate({ invoice, items: invoiceItems });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Modern Header Bar */}
      <header className="bg-white border-b border-gray-200 px-10 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setLocation("/invoices")} 
            className="gap-2 hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div className="flex items-center gap-4">
            <Building className="w-6 h-6 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">PharmaCare System</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <Calendar className="w-3 h-3 mr-1" />
            {format(new Date(), "MMM dd, yyyy")}
          </Badge>
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Main Container */}
      <main className="container mx-auto px-4 py-8 flex-1">
        <Card className="bg-white shadow-lg rounded-md">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Invoice Header Block */}
              <div className="flex items-center justify-between border-b pb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">Invoice #{Date.now().toString().slice(-6)}</h1>
                  <p className="text-base text-gray-600">Created on {format(new Date(), "MMMM dd, yyyy")}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Status</p>
                  <Badge className="bg-yellow-100 text-yellow-800">Draft</Badge>
                </div>
              </div>

              {/* Info Section: Pharmacy + Patient */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Pharmacy Info */}
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2 mb-4">From</h2>
                  <div className="space-y-2">
                    <p className="font-semibold text-gray-900">PharmaCare Management System</p>
                    <p className="text-base text-gray-600">123 Healthcare Avenue</p>
                    <p className="text-base text-gray-600">Medical District, City 12345</p>
                    <p className="text-base text-gray-600">Phone: (555) 123-4567</p>
                    <p className="text-base text-gray-600">Email: info@pharmacare.com</p>
                  </div>
                </div>

                {/* Patient Info */}
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2 mb-4">Bill To</h2>
                  
                  <div className="mb-4">
                    <Select value={invoiceData.patientId} onValueChange={handlePatientSelect}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a patient" />
                      </SelectTrigger>
                      <SelectContent>
                        {patients.map((patient) => (
                          <SelectItem key={patient.id} value={patient.id}>
                            {patient.firstName} {patient.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedPatient && (
                    <div className="space-y-2">
                      <p className="font-semibold text-gray-900">
                        {selectedPatient.firstName} {selectedPatient.lastName}
                      </p>
                      <p className="text-base text-gray-600">{selectedPatient.phone}</p>
                      <p className="text-base text-gray-600">{selectedPatient.email}</p>
                      {selectedPatient.address && (
                        <p className="text-base text-gray-600">{selectedPatient.address}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Date Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="issueDate" className="text-sm font-medium">Issue Date</Label>
                  <Input
                    id="issueDate"
                    type="date"
                    value={invoiceData.issueDate}
                    onChange={(e) => setInvoiceData({...invoiceData, issueDate: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="dueDate" className="text-sm font-medium">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={invoiceData.dueDate}
                    onChange={(e) => setInvoiceData({...invoiceData, dueDate: e.target.value})}
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Invoice Items Table */}
              <div className="rounded-md shadow-md overflow-hidden border">
                <div className="bg-gray-50 px-6 py-3 border-b">
                  <h3 className="text-lg font-semibold text-gray-900">Invoice Items</h3>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="text-left font-medium text-gray-700 px-6 py-3">Item</th>
                        <th className="text-left font-medium text-gray-700 px-6 py-3">Description</th>
                        <th className="text-right font-medium text-gray-700 px-6 py-3">Quantity</th>
                        <th className="text-right font-medium text-gray-700 px-6 py-3">Unit Price</th>
                        <th className="text-right font-medium text-gray-700 px-6 py-3">Discount %</th>
                        <th className="text-right font-medium text-gray-700 px-6 py-3">Total</th>
                        <th className="w-12"></th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {items.map((item, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <Select
                              value={item.medicationId}
                              onValueChange={(value) => updateItem(index, 'medicationId', value)}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select medication" />
                              </SelectTrigger>
                              <SelectContent>
                                {medications.map((medication) => (
                                  <SelectItem key={medication.id} value={medication.id}>
                                    {medication.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </td>
                          
                          <td className="px-6 py-4 text-gray-600">
                            {item.description}
                          </td>
                          
                          <td className="px-6 py-4">
                            <Input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                              className="text-right w-20"
                            />
                          </td>
                          
                          <td className="px-6 py-4">
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              value={item.unitPrice}
                              onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                              className="text-right w-24"
                            />
                          </td>
                          
                          <td className="px-6 py-4">
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={item.discount}
                              onChange={(e) => updateItem(index, 'discount', parseFloat(e.target.value) || 0)}
                              className="text-right w-20"
                            />
                          </td>
                          
                          <td className="px-6 py-4 text-right font-medium">
                            ${item.total.toFixed(2)}
                          </td>
                          
                          <td className="px-6 py-4">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(index)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {items.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No items added yet</p>
                  </div>
                )}
              </div>

              {/* Add Item Button */}
              <div className="flex justify-end mt-4">
                <Button type="button" onClick={addItem} className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Item
                </Button>
              </div>

              {/* Summary + Input Sidebar */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
                <div></div> {/* Empty space */}
                
                <div className="md:col-start-2">
                  <Card className="max-w-sm ml-auto">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-xl font-semibold border-b border-gray-200 pb-2">Invoice Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      
                      {/* Tax Rate Input */}
                      <div className="flex justify-between items-center">
                        <Label htmlFor="taxRate" className="text-sm">Tax Rate (%)</Label>
                        <Input
                          id="taxRate"
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          value={taxRate}
                          onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                          className="w-24 text-right"
                        />
                      </div>

                      {/* Additional Discount Input */}
                      <div className="flex justify-between items-center">
                        <Label htmlFor="discount" className="text-sm">Additional Discount ($)</Label>
                        <Input
                          id="discount"
                          type="number"
                          step="0.01"
                          min="0"
                          value={discountAmount}
                          onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                          className="w-24 text-right"
                        />
                      </div>

                      <Separator />

                      {/* Summary Rows */}
                      <div className="space-y-2">
                        <div className="flex justify-between py-1">
                          <span className="text-gray-600">Subtotal:</span>
                          <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-gray-600">Discount:</span>
                          <span className="text-red-600">-${totalDiscount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-gray-600">Tax ({taxRate}%):</span>
                          <span>${taxAmount.toFixed(2)}</span>
                        </div>
                        
                        {/* Final Total */}
                        <div className="flex justify-between font-bold text-lg text-blue-600 border-t pt-2 mt-2">
                          <span>Total:</span>
                          <span>${finalTotal.toFixed(2)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Action Buttons: Print & PDF */}
              <div className="flex items-center justify-between pt-6 border-t">
                <div className="flex space-x-2">
                  <Button type="button" variant="outline" className="flex items-center gap-2">
                    <Printer className="w-4 h-4" />
                    Print Invoice
                  </Button>
                  <Button type="button" variant="outline" className="flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Download PDF
                  </Button>
                </div>
                
                <div className="flex space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setLocation("/invoices")}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createInvoiceMutation.isPending || !selectedPatient || items.length === 0}
                    className="flex items-center gap-2"
                  >
                    {createInvoiceMutation.isPending ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Create Invoice
                      </>
                    )}
                  </Button>
                </div>
              </div>

            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
