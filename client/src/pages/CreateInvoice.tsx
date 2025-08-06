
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
        description: "Please select a patient from the search results",
        variant: "destructive",
      });
      return;
    }
    
    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one medication item",
        variant: "destructive",
      });
      return;
    }

    // Validate all items have required fields
    const invalidItems = items.filter(item => 
      !item.medicationId || !item.medicationName || item.quantity <= 0 || item.unitPrice <= 0
    );

    if (invalidItems.length > 0) {
      toast({
        title: "Error",
        description: "Please complete all medication details and ensure valid quantities and prices",
        variant: "destructive",
      });
      return;
    }

    if (finalTotal <= 0) {
      toast({
        title: "Error",
        description: "Invoice total must be greater than $0.00",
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

  // Handle clear form
  const handleClear = () => {
    setInvoiceData({
      patientId: "",
      issueDate: format(new Date(), "yyyy-MM-dd"),
      dueDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), "yyyy-MM-dd"),
      notes: "Thank you for your purchase. Please consult your doctor or pharmacist for any medication-related questions."
    });
    setItems([]);
    setSelectedPatient(null);
    setTaxRate(8.5);
    setDiscountAmount(0);
    
    toast({
      title: "Form Cleared",
      description: "All fields have been reset",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Compact Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setLocation("/invoices")} 
            className="gap-2 hover:bg-gray-100 h-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div className="flex items-center gap-3">
            <Building className="w-5 h-5 text-blue-600" />
            <span className="text-lg font-semibold text-gray-900">MediCare Pharmacy</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
            <Calendar className="w-3 h-3 mr-1" />
            {format(new Date(), "MMM dd, yyyy")}
          </Badge>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Main Container */}
      <main className="container mx-auto px-4 py-4 flex-1">
        <Card className="bg-white shadow-sm rounded-md max-w-6xl mx-auto">
          <CardContent className="p-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Invoice Header Block */}
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">Invoice #{Date.now().toString().slice(-6)}</h1>
                  <p className="text-sm text-gray-600">Generated on {format(new Date(), "MMMM dd, yyyy, hh:mm a")}</p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleClear}
                  className="h-8 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                >
                  Clear
                </Button>
              </div>

              {/* Info Section: Pharmacy + Patient */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Pharmacy Info */}
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">Pharmacy Information</h2>
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold text-gray-900">MediCare Pharmacy</p>
                    <p className="text-gray-600">123 Health St, Anytown, USA</p>
                    <p className="text-gray-600">(555) 123-4567</p>
                    <p className="text-gray-600">info@medicarepharmacy.com</p>
                  </div>
                </div>

                {/* Patient Info */}
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">Patient Information</h2>
                  
                  <div className="mb-3">
                    <div className="relative">
                      <Input
                        type="text"
                        placeholder="Search patient by name, email, or phone..."
                        onChange={(e) => {
                          const searchValue = e.target.value;
                          if (searchValue === "") {
                            setSelectedPatient(null);
                            setInvoiceData({ ...invoiceData, patientId: "" });
                            return;
                          }
                          
                          const searchTerm = searchValue.toLowerCase();
                          const matchingPatient = patients.find(p => 
                            `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchTerm) ||
                            p.email?.toLowerCase().includes(searchTerm) ||
                            p.phone?.toLowerCase().includes(searchTerm)
                          );
                          
                          if (matchingPatient && searchValue === `${matchingPatient.firstName} ${matchingPatient.lastName}`) {
                            handlePatientSelect(matchingPatient.id);
                          } else {
                            // Clear selection when typing doesn't match any patient exactly
                            setSelectedPatient(null);
                            setInvoiceData({ ...invoiceData, patientId: "" });
                          }
                        }}
                        onFocus={() => {
                          // Clear the field when user focuses to allow easy retyping
                          if (selectedPatient) {
                            setSelectedPatient(null);
                            setInvoiceData({ ...invoiceData, patientId: "" });
                          }
                        }}
                        className="w-full h-9 pr-8"
                        list="patients-list"
                      />
                      <User className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <datalist id="patients-list">
                        {patients.map((patient) => (
                          <option key={patient.id} value={`${patient.firstName} ${patient.lastName}`}>
                            {patient.firstName} {patient.lastName} - {patient.email || patient.phone}
                          </option>
                        ))}
                      </datalist>
                    </div>
                    {!selectedPatient && invoiceData.patientId === "" && (
                      <p className="text-xs text-gray-500 mt-1">
                        Start typing to search patients by name, email, or phone number
                      </p>
                    )}
                  </div>

                  {selectedPatient && (
                    <div className="space-y-1 text-sm">
                      <p className="font-semibold text-gray-900">
                        {selectedPatient.firstName} {selectedPatient.lastName}
                      </p>
                      <p className="text-gray-600">March 15, 1985</p>
                      <p className="text-gray-600">456 Wellness Ave, Anytown, USA</p>
                      <p className="text-gray-600">(555) 987-6543</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Invoice Items Table */}
              <div className="rounded-md shadow-sm overflow-hidden border">
                <div className="bg-gray-50 px-4 py-2 border-b">
                  <h3 className="text-base font-semibold text-gray-900">Invoice Items</h3>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="text-left font-medium text-gray-700 px-3 py-2 w-1/4">Item</th>
                        <th className="text-left font-medium text-gray-700 px-3 py-2 w-1/4">Description</th>
                        <th className="text-center font-medium text-gray-700 px-3 py-2 w-20">Quantity</th>
                        <th className="text-center font-medium text-gray-700 px-3 py-2 w-24">Unit Price</th>
                        <th className="text-center font-medium text-gray-700 px-3 py-2 w-20">Discount</th>
                        <th className="text-right font-medium text-gray-700 px-3 py-2 w-20">Total</th>
                        <th className="w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {items.map((item, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-3 py-2">
                            <div className="relative">
                              <Input
                                type="text"
                                placeholder="Search by name, strength, or form..."
                                onChange={(e) => {
                                  const searchValue = e.target.value;
                                  updateItem(index, 'medicationName', searchValue);
                                  
                                  if (searchValue === "") {
                                    updateItem(index, 'medicationId', "");
                                    updateItem(index, 'description', "");
                                    updateItem(index, 'unitPrice', 0);
                                    return;
                                  }
                                  
                                  const searchTerm = searchValue.toLowerCase();
                                  const matchingMedication = medications.find(m => 
                                    m.name.toLowerCase().includes(searchTerm) ||
                                    m.strength.toLowerCase().includes(searchTerm) ||
                                    m.dosageForm.toLowerCase().includes(searchTerm)
                                  );
                                  
                                  if (matchingMedication && searchValue === matchingMedication.name) {
                                    updateItem(index, 'medicationId', matchingMedication.id);
                                  } else {
                                    // Clear medication ID when typing doesn't match any medication exactly
                                    updateItem(index, 'medicationId', "");
                                  }
                                }}
                                onFocus={() => {
                                  // Clear the field when user focuses to allow easy retyping
                                  if (item.medicationId) {
                                    updateItem(index, 'medicationName', "");
                                    updateItem(index, 'medicationId', "");
                                    updateItem(index, 'description', "");
                                    updateItem(index, 'unitPrice', 0);
                                  }
                                }}
                                className="w-full h-8 text-xs pr-6"
                                list={`medications-list-${index}`}
                              />
                              <FileText className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400" />
                              <datalist id={`medications-list-${index}`}>
                                {medications
                                  .filter(medication => 
                                    !item.medicationName || 
                                    medication.name.toLowerCase().includes(item.medicationName.toLowerCase()) ||
                                    medication.strength.toLowerCase().includes(item.medicationName.toLowerCase()) ||
                                    medication.dosageForm.toLowerCase().includes(item.medicationName.toLowerCase())
                                  )
                                  .slice(0, 10)
                                  .map((medication) => (
                                    <option key={medication.id} value={medication.name}>
                                      {medication.name} - {medication.strength} {medication.dosageForm} (${medication.price})
                                    </option>
                                  ))}
                              </datalist>
                            </div>
                            {item.medicationName && !item.medicationId && (
                              <p className="text-xs text-amber-600 mt-1">
                                No exact match found. Please select from suggestions.
                              </p>
                            )}
                          </td>
                          
                          <td className="px-3 py-2 text-gray-600 text-xs">
                            {item.description}
                          </td>
                          
                          <td className="px-3 py-2 text-center">
                            <Input
                              type="number"
                              min="1"
                              max="999"
                              value={item.quantity || ""}
                              onChange={(e) => {
                                const qty = parseInt(e.target.value) || 0;
                                updateItem(index, 'quantity', Math.max(1, qty));
                              }}
                              placeholder="1"
                              className="text-center w-full h-8 text-xs"
                            />
                          </td>
                          
                          <td className="px-3 py-2 text-center">
                            <div className="relative">
                              <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-xs text-gray-500">$</span>
                              <Input
                                type="number"
                                step="0.01"
                                min="0"
                                value={item.unitPrice || ""}
                                onChange={(e) => {
                                  const price = parseFloat(e.target.value) || 0;
                                  updateItem(index, 'unitPrice', Math.max(0, price));
                                }}
                                placeholder="0.00"
                                className="text-right w-full h-8 text-xs pl-6"
                              />
                            </div>
                          </td>
                          
                          <td className="px-3 py-2 text-center">
                            <div className="relative">
                              <Input
                                type="number"
                                min="0"
                                max="100"
                                value={item.discount}
                                onChange={(e) => updateItem(index, 'discount', parseFloat(e.target.value) || 0)}
                                className="text-center w-full h-8 text-xs"
                              />
                              <span className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs text-gray-500">%</span>
                            </div>
                          </td>
                          
                          <td className="px-3 py-2 text-right font-medium text-sm">
                            ${item.total.toFixed(2)}
                          </td>
                          
                          <td className="px-3 py-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(index)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    {/* Embedded Add Item Button Row */}
                      <tr className="hover:bg-gray-50 border-t border-gray-200">
                        <td colSpan={7} className="px-3 py-4 text-center">
                          <Button 
                            type="button" 
                            onClick={addItem} 
                            size="sm" 
                            variant="outline"
                            className="flex items-center gap-2 h-8 mx-auto border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50 text-gray-600 hover:text-blue-600"
                          >
                            <Plus className="w-4 h-4" />
                            Add Item
                          </Button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {items.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-10 h-10 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">No items added yet</p>
                  </div>
                )}
              </div>

              {/* Summary Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div></div> {/* Empty space */}
                <div></div> {/* Empty space */}
                
                <div className="md:col-start-3">
                  <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base font-semibold">Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                      
                      {/* Tax Rate Input */}
                      <div className="flex justify-between items-center">
                        <Label htmlFor="taxRate" className="text-xs">Tax Rate (%)</Label>
                        <Input
                          id="taxRate"
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          value={taxRate}
                          onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                          className="w-20 text-right h-8 text-xs"
                        />
                      </div>

                      {/* Additional Discount Input */}
                      <div className="flex justify-between items-center">
                        <Label htmlFor="discount" className="text-xs">Discount ($)</Label>
                        <Input
                          id="discount"
                          type="number"
                          step="0.01"
                          min="0"
                          value={discountAmount}
                          onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                          className="w-20 text-right h-8 text-xs"
                        />
                      </div>

                      <Separator />

                      {/* Summary Rows */}
                      <div className="space-y-2">
                        <div className="flex justify-between py-1">
                          <span className="text-gray-600">Subtotal</span>
                          <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-gray-600">Discount</span>
                          <span className="text-red-600">-${totalDiscount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-gray-600">Tax ({taxRate}%)</span>
                          <span>${taxAmount.toFixed(2)}</span>
                        </div>
                        
                        {/* Final Total */}
                        <div className="flex justify-between font-bold text-base text-blue-600 border-t pt-2 mt-2">
                          <span>Total</span>
                          <span>${finalTotal.toFixed(2)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex space-x-2">
                  <Button type="button" variant="outline" size="sm" className="flex items-center gap-2 h-8">
                    <Printer className="w-4 h-4" />
                    Print
                  </Button>
                  <Button type="button" variant="outline" size="sm" className="flex items-center gap-2 h-8">
                    <Download className="w-4 h-4" />
                    Download PDF
                  </Button>
                </div>
                
                <div className="flex space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => setLocation("/invoices")}
                    className="h-8"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createInvoiceMutation.isPending || !selectedPatient || items.length === 0}
                    size="sm"
                    className="flex items-center gap-2 h-8"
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
