
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Settings,
  Download,
  Printer,
  Building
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
    notes: "Thank you for your purchase."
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

  // Generate invoice number
  const invoiceNumber = `20240715-${Date.now().toString().slice(-3)}`;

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
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b">
        <div className="flex items-center gap-3">
          <Building className="w-6 h-6 text-blue-500" />
          <span className="text-lg font-semibold">MediCare Pharmacy</span>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Invoice Content */}
      <div className="max-w-4xl mx-auto p-6">
        <form onSubmit={handleSubmit}>
          {/* Invoice Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-2xl font-semibold mb-2">Invoice #{invoiceNumber}</h1>
              <p className="text-sm text-gray-500">Generated on {format(new Date(), "MMMM dd, yyyy, h:mm a")}</p>
            </div>
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4" />
            </Button>
          </div>

          {/* Pharmacy and Patient Info */}
          <div className="grid grid-cols-2 gap-12 mb-8">
            {/* Pharmacy Information */}
            <div>
              <h2 className="font-semibold text-gray-900 mb-3">Pharmacy Information</h2>
              <div className="text-sm space-y-1">
                <p className="font-medium">MediCare Pharmacy</p>
                <p className="text-gray-600">123 Health St, Anytown, USA</p>
                <p className="text-gray-600">(555) 123-4567</p>
                <p className="text-gray-600">info@medicarepharmacy.com</p>
              </div>
            </div>

            {/* Patient Information */}
            <div>
              <h2 className="font-semibold text-gray-900 mb-3">Patient Information</h2>
              
              <Select value={invoiceData.patientId} onValueChange={handlePatientSelect}>
                <SelectTrigger className="w-full mb-3">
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

              {selectedPatient && (
                <div className="text-sm space-y-1">
                  <p className="font-medium">{selectedPatient.firstName} {selectedPatient.lastName}</p>
                  <p className="text-gray-600">{format(new Date(selectedPatient.dateOfBirth), "MMMM dd, yyyy")}</p>
                  <p className="text-gray-600">{selectedPatient.address}</p>
                  <p className="text-gray-600">{selectedPatient.phone}</p>
                </div>
              )}
            </div>
          </div>

          {/* Invoice Items Table */}
          <div className="mb-6">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-50 border-b">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Item</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Description</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-700">Quantity</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Unit Price</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-700">Discount</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index} className="border-b">
                    <td className="py-3 px-4">
                      <Select
                        value={item.medicationId}
                        onValueChange={(value) => updateItem(index, 'medicationId', value)}
                      >
                        <SelectTrigger className="w-full border-0 p-0 h-auto shadow-none">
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
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {item.description}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                        className="w-16 text-center border-0 p-0 shadow-none"
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                        className="w-20 text-right border-0 p-0 shadow-none"
                      />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={item.discount}
                        onChange={(e) => updateItem(index, 'discount', parseFloat(e.target.value) || 0)}
                        className="w-16 text-center border-0 p-0 shadow-none"
                      />
                      <span className="text-xs text-gray-500">%</span>
                    </td>
                    <td className="py-3 px-4 text-right font-medium">
                      ${item.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end mt-4">
              <Button type="button" onClick={addItem} className="bg-blue-500 hover:bg-blue-600">
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </div>
          </div>

          {/* Summary */}
          <div className="flex justify-end">
            <div className="w-80">
              <div className="bg-gray-50 p-4 rounded">
                <h3 className="font-semibold mb-4">Summary</h3>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount</span>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={discountAmount}
                        onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                        className="w-20 h-6 text-xs text-right"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax ({taxRate}%)</span>
                    <span>${taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-blue-600 border-t pt-2">
                    <span>Total</span>
                    <span>${finalTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between mt-8">
            <div className="flex gap-2">
              <Button type="button" variant="outline">
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
              <Button type="button" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            </div>
            
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setLocation("/invoices")}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createInvoiceMutation.isPending || !selectedPatient || items.length === 0}
                className="bg-blue-500 hover:bg-blue-600"
              >
                {createInvoiceMutation.isPending ? "Creating..." : "Create Invoice"}
              </Button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}
