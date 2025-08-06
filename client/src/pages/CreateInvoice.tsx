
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
    <div className="h-screen overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-white">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setLocation("/invoices")} className="gap-2">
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

      <form onSubmit={handleSubmit} className="flex-1 overflow-hidden">
        <div className="h-full flex">
          {/* Left Column */}
          <div className="w-1/2 p-4 overflow-y-auto border-r">
            {/* Patient & Pharmacy Info */}
            <div className="space-y-4">
              <Card className="h-fit">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <User className="w-4 h-4 text-green-600" />
                    Patient Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label htmlFor="patient" className="text-sm">Select Patient</Label>
                    <Select value={invoiceData.patientId} onValueChange={handlePatientSelect}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Choose a patient" />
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
                    <div className="p-2 bg-gray-50 rounded text-xs">
                      <p className="font-medium">{selectedPatient.firstName} {selectedPatient.lastName}</p>
                      <p className="text-gray-600">{selectedPatient.phone}</p>
                      <p className="text-gray-600">{selectedPatient.address}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="h-fit">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Building className="w-4 h-4 text-blue-600" />
                    Pharmacy Info
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-1">
                  <p className="font-semibold">PharmaCare Management</p>
                  <p className="text-gray-600">123 Healthcare Ave, Medical District</p>
                  <p className="text-gray-600">(555) 123-4567</p>
                </CardContent>
              </Card>

              <Card className="h-fit">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FileText className="w-4 h-4 text-purple-600" />
                    Invoice Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor="issueDate" className="text-sm">Issue Date</Label>
                      <Input
                        id="issueDate"
                        type="date"
                        value={invoiceData.issueDate}
                        onChange={(e) => setInvoiceData({...invoiceData, issueDate: e.target.value})}
                        className="h-8"
                      />
                    </div>
                    <div>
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
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Column */}
          <div className="w-1/2 p-4 overflow-y-auto flex flex-col">
            {/* Invoice Items */}
            <Card className="flex-1 flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Calculator className="w-4 h-4 text-orange-600" />
                    Items
                  </CardTitle>
                  <Button type="button" onClick={addItem} variant="outline" size="sm" className="gap-1 h-7">
                    <Plus className="w-3 h-3" />
                    Add
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden">
                <div className="h-full flex flex-col">
                  {/* Items List */}
                  <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
                    {items.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No items added yet</p>
                      </div>
                    ) : (
                      items.map((item, index) => (
                        <div key={index} className="p-2 border rounded-lg space-y-2">
                          <div className="flex items-center justify-between">
                            <Select
                              value={item.medicationId}
                              onValueChange={(value) => updateItem(index, 'medicationId', value)}
                            >
                              <SelectTrigger className="h-7 flex-1 mr-2">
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
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(index)}
                              className="text-red-500 hover:text-red-700 h-7 w-7 p-0"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <Label className="text-xs">Qty</Label>
                              <Input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                                className="h-7 text-center"
                              />
                            </div>
                            <div>
                              <Label className="text-xs">Price</Label>
                              <Input
                                type="number"
                                step="0.01"
                                min="0"
                                value={item.unitPrice}
                                onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                                className="h-7"
                              />
                            </div>
                            <div>
                              <Label className="text-xs">Disc%</Label>
                              <Input
                                type="number"
                                min="0"
                                max="100"
                                value={item.discount}
                                onChange={(e) => updateItem(index, 'discount', parseFloat(e.target.value) || 0)}
                                className="h-7"
                              />
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <span className="font-medium">${item.total.toFixed(2)}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Summary */}
            <Card className="mt-4">
              <CardContent className="p-3">
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div>
                      <Label className="text-xs">Tax Rate (%)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        value={taxRate}
                        onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                        className="h-7"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Add'l Discount ($)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={discountAmount}
                        onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                        className="h-7"
                      />
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-red-600">
                      <span>Discount:</span>
                      <span>-${totalDiscount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax:</span>
                      <span>${taxAmount.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-blue-600">
                      <span>Total:</span>
                      <span>${finalTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-end gap-2 mt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setLocation("/invoices")}
                className="h-8"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createInvoiceMutation.isPending || !selectedPatient || items.length === 0}
                className="gap-1 h-8"
              >
                {createInvoiceMutation.isPending ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="w-3 h-3" />
                    Create
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
