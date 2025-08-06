
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Calculator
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
    <div className="h-screen overflow-hidden bg-gray-50">
      <div className="h-full flex flex-col">
        {/* Compact Header */}
        <div className="bg-white border-b px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setLocation("/invoices")} className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Create Invoice</h1>
              <p className="text-sm text-gray-600">Generate new patient invoice</p>
            </div>
          </div>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <Calendar className="w-3 h-3 mr-1" />
            {format(new Date(), "MMM dd, yyyy")}
          </Badge>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 overflow-hidden">
          <form onSubmit={handleSubmit} className="h-full">
            <div className="grid grid-cols-12 gap-4 h-full">
              
              {/* Left Column - Invoice Details */}
              <div className="col-span-8 space-y-4">
                
                {/* Basic Info Row */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className="h-fit">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Building className="w-4 h-4 text-blue-600" />
                        Pharmacy Info
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm space-y-1">
                      <p className="font-semibold">PharmaCare System</p>
                      <p className="text-gray-600">123 Healthcare Ave</p>
                      <p className="text-gray-600">(555) 123-4567</p>
                    </CardContent>
                  </Card>

                  <Card className="h-fit">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <User className="w-4 h-4 text-green-600" />
                        Patient
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Select value={invoiceData.patientId} onValueChange={handlePatientSelect}>
                        <SelectTrigger className="h-8">
                          <SelectValue placeholder="Select patient" />
                        </SelectTrigger>
                        <SelectContent>
                          {patients.map((patient) => (
                            <SelectItem key={patient.id} value={patient.id}>
                              {patient.firstName} {patient.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      {selectedPatient && (
                        <div className="text-sm text-gray-600 space-y-1">
                          <p className="font-medium text-gray-900">{selectedPatient.firstName} {selectedPatient.lastName}</p>
                          <p>{selectedPatient.phone}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Dates Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="issueDate" className="text-sm">Issue Date</Label>
                    <Input
                      id="issueDate"
                      type="date"
                      value={invoiceData.issueDate}
                      onChange={(e) => setInvoiceData({...invoiceData, issueDate: e.target.value})}
                      className="h-8"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="dueDate" className="text-sm">Due Date</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={invoiceData.dueDate}
                      onChange={(e) => setInvoiceData({...invoiceData, dueDate: e.target.value})}
                      className="h-8"
                    />
                  </div>
                </div>

                {/* Invoice Items */}
                <Card className="flex-1">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Calculator className="w-4 h-4 text-orange-600" />
                        Items
                      </CardTitle>
                      <Button type="button" onClick={addItem} variant="outline" size="sm" className="gap-2">
                        <Plus className="w-3 h-3" />
                        Add Item
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="max-h-60 overflow-y-auto">
                      {/* Compact Table Header */}
                      <div className="grid grid-cols-12 gap-2 p-2 bg-gray-50 text-xs font-medium text-gray-700 border-b sticky top-0">
                        <div className="col-span-4">Medication</div>
                        <div className="col-span-1 text-center">Qty</div>
                        <div className="col-span-2 text-right">Price</div>
                        <div className="col-span-2 text-center">Disc%</div>
                        <div className="col-span-2 text-right">Total</div>
                        <div className="col-span-1"></div>
                      </div>

                      {/* Items */}
                      {items.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 items-center p-2 border-b text-sm">
                          <div className="col-span-4">
                            <Select
                              value={item.medicationId}
                              onValueChange={(value) => updateItem(index, 'medicationId', value)}
                            >
                              <SelectTrigger className="h-7 text-xs">
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                {medications.map((medication) => (
                                  <SelectItem key={medication.id} value={medication.id}>
                                    {medication.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="col-span-1">
                            <Input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                              className="h-7 text-center text-xs"
                            />
                          </div>
                          
                          <div className="col-span-2">
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              value={item.unitPrice}
                              onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                              className="h-7 text-right text-xs"
                            />
                          </div>
                          
                          <div className="col-span-2">
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={item.discount}
                              onChange={(e) => updateItem(index, 'discount', parseFloat(e.target.value) || 0)}
                              className="h-7 text-center text-xs"
                            />
                          </div>
                          
                          <div className="col-span-2 text-right font-medium text-xs">
                            ${item.total.toFixed(2)}
                          </div>
                          
                          <div className="col-span-1 flex justify-end">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(index)}
                              className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}

                      {items.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No items added yet</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Summary & Actions */}
              <div className="col-span-4 space-y-4">
                
                {/* Tax & Discount Settings */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="taxRate" className="text-sm">Tax Rate (%)</Label>
                      <Input
                        id="taxRate"
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        value={taxRate}
                        onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                        className="h-8"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="discount" className="text-sm">Additional Discount ($)</Label>
                      <Input
                        id="discount"
                        type="number"
                        step="0.01"
                        min="0"
                        value={discountAmount}
                        onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                        className="h-8"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Invoice Summary */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal:</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Discount:</span>
                      <span className="text-red-600">-${totalDiscount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Tax ({taxRate}%):</span>
                      <span>${taxAmount.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total:</span>
                      <span className="text-blue-600">${finalTotal.toFixed(2)}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Notes */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder="Additional notes..."
                      value={invoiceData.notes}
                      onChange={(e) => setInvoiceData({...invoiceData, notes: e.target.value})}
                      rows={3}
                      className="text-sm"
                    />
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <Button 
                    type="submit" 
                    disabled={createInvoiceMutation.isPending || !selectedPatient || items.length === 0}
                    className="w-full gap-2"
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
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setLocation("/invoices")}
                    className="w-full"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
