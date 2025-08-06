import {
  users,
  medications,
  patients,
  prescriptions,
  invoices,
  invoiceItems,
  type User,
  type UpsertUser,
  type Medication,
  type InsertMedication,
  type Patient,
  type InsertPatient,
  type Prescription,
  type InsertPrescription,
  type Invoice,
  type InsertInvoice,
  type InvoiceItem,
  type InsertInvoiceItem,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, like, or, and, sql, lt } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, userData: Partial<UpsertUser>): Promise<User>;
  
  // Medication operations
  getMedications(): Promise<Medication[]>;
  getMedication(id: string): Promise<Medication | undefined>;
  createMedication(medication: InsertMedication): Promise<Medication>;
  updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication>;
  deleteMedication(id: string): Promise<void>;
  searchMedications(query: string): Promise<Medication[]>;
  getLowStockMedications(): Promise<Medication[]>;
  getExpiringMedications(days: number): Promise<Medication[]>;
  
  // Patient operations
  getPatients(): Promise<Patient[]>;
  getPatient(id: string): Promise<Patient | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient>;
  deletePatient(id: string): Promise<void>;
  searchPatients(query: string): Promise<Patient[]>;
  
  // Prescription operations
  getPrescriptions(): Promise<any[]>;
  getPrescription(id: string): Promise<any | undefined>;
  createPrescription(prescription: InsertPrescription): Promise<Prescription>;
  updatePrescription(id: string, prescription: Partial<InsertPrescription>): Promise<Prescription>;
  deletePrescription(id: string): Promise<void>;
  
  // Invoice operations
  getInvoices(): Promise<any[]>;
  getInvoicesByCreatedBy(userId: string): Promise<any[]>;
  getInvoice(id: string): Promise<any | undefined>;
  createInvoice(invoice: InsertInvoice, items: InsertInvoiceItem[]): Promise<Invoice>;
  updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: string): Promise<void>;
  
  // Dashboard statistics
  getDashboardStats(): Promise<{
    totalMedications: number;
    activePrescriptions: number;
    totalPatients: number;
    monthlyRevenue: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, userData: Partial<UpsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...userData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Medication operations
  async getMedications(): Promise<Medication[]> {
    return await db.select().from(medications).orderBy(asc(medications.name));
  }

  async getMedication(id: string): Promise<Medication | undefined> {
    const [medication] = await db.select().from(medications).where(eq(medications.id, id));
    return medication;
  }

  async createMedication(medication: InsertMedication): Promise<Medication> {
    const [newMedication] = await db.insert(medications).values(medication).returning();
    return newMedication;
  }

  async updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication> {
    const [updatedMedication] = await db
      .update(medications)
      .set({ ...medication, updatedAt: new Date() })
      .where(eq(medications.id, id))
      .returning();
    return updatedMedication;
  }

  async deleteMedication(id: string): Promise<void> {
    await db.delete(medications).where(eq(medications.id, id));
  }

  async searchMedications(query: string): Promise<Medication[]> {
    return await db
      .select()
      .from(medications)
      .where(
        or(
          like(medications.name, `%${query}%`),
          like(medications.genericName, `%${query}%`),
          like(medications.brand, `%${query}%`),
          like(medications.sku, `%${query}%`)
        )
      )
      .orderBy(asc(medications.name));
  }

  async getLowStockMedications(): Promise<Medication[]> {
    return await db
      .select()
      .from(medications)
      .where(sql`${medications.currentStock} <= ${medications.minimumStock}`)
      .orderBy(asc(medications.currentStock));
  }

  async getExpiringMedications(days: number): Promise<Medication[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);
    
    return await db
      .select()
      .from(medications)
      .where(
        and(
          lt(medications.expiryDate, futureDate.toISOString().split('T')[0]),
          sql`${medications.expiryDate} IS NOT NULL`
        )
      )
      .orderBy(asc(medications.expiryDate));
  }

  // Patient operations
  async getPatients(): Promise<Patient[]> {
    return await db.select().from(patients).orderBy(asc(patients.lastName), asc(patients.firstName));
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.id, id));
    return patient;
  }

  async createPatient(patient: InsertPatient): Promise<Patient> {
    const [newPatient] = await db.insert(patients).values(patient).returning();
    return newPatient;
  }

  async updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient> {
    const [updatedPatient] = await db
      .update(patients)
      .set({ ...patient, updatedAt: new Date() })
      .where(eq(patients.id, id))
      .returning();
    return updatedPatient;
  }

  async deletePatient(id: string): Promise<void> {
    await db.delete(patients).where(eq(patients.id, id));
  }

  async searchPatients(query: string): Promise<Patient[]> {
    return await db
      .select()
      .from(patients)
      .where(
        or(
          like(patients.firstName, `%${query}%`),
          like(patients.lastName, `%${query}%`),
          like(patients.patientId, `%${query}%`),
          like(patients.phone, `%${query}%`),
          like(patients.email, `%${query}%`)
        )
      )
      .orderBy(asc(patients.lastName), asc(patients.firstName));
  }

  // Prescription operations
  async getPrescriptions(): Promise<any[]> {
    return await db
      .select({
        id: prescriptions.id,
        prescriptionNumber: prescriptions.prescriptionNumber,
        quantity: prescriptions.quantity,
        dosage: prescriptions.dosage,
        instructions: prescriptions.instructions,
        refills: prescriptions.refills,
        status: prescriptions.status,
        prescribedDate: prescriptions.prescribedDate,
        dispensedDate: prescriptions.dispensedDate,
        prescribedBy: prescriptions.prescribedBy,
        notes: prescriptions.notes,
        createdAt: prescriptions.createdAt,
        patient: {
          id: patients.id,
          patientId: patients.patientId,
          firstName: patients.firstName,
          lastName: patients.lastName,
        },
        medication: {
          id: medications.id,
          name: medications.name,
          strength: medications.strength,
          dosageForm: medications.dosageForm,
        },
      })
      .from(prescriptions)
      .leftJoin(patients, eq(prescriptions.patientId, patients.id))
      .leftJoin(medications, eq(prescriptions.medicationId, medications.id))
      .orderBy(desc(prescriptions.createdAt));
  }

  async getPrescription(id: string): Promise<any | undefined> {
    const [prescription] = await db
      .select({
        id: prescriptions.id,
        prescriptionNumber: prescriptions.prescriptionNumber,
        quantity: prescriptions.quantity,
        dosage: prescriptions.dosage,
        instructions: prescriptions.instructions,
        refills: prescriptions.refills,
        status: prescriptions.status,
        prescribedDate: prescriptions.prescribedDate,
        dispensedDate: prescriptions.dispensedDate,
        prescribedBy: prescriptions.prescribedBy,
        notes: prescriptions.notes,
        createdAt: prescriptions.createdAt,
        patient: {
          id: patients.id,
          patientId: patients.patientId,
          firstName: patients.firstName,
          lastName: patients.lastName,
        },
        medication: {
          id: medications.id,
          name: medications.name,
          strength: medications.strength,
          dosageForm: medications.dosageForm,
        },
      })
      .from(prescriptions)
      .leftJoin(patients, eq(prescriptions.patientId, patients.id))
      .leftJoin(medications, eq(prescriptions.medicationId, medications.id))
      .where(eq(prescriptions.id, id));
    return prescription;
  }

  async createPrescription(prescription: InsertPrescription): Promise<Prescription> {
    const [newPrescription] = await db.insert(prescriptions).values(prescription).returning();
    return newPrescription;
  }

  async updatePrescription(id: string, prescription: Partial<InsertPrescription>): Promise<Prescription> {
    const [updatedPrescription] = await db
      .update(prescriptions)
      .set({ ...prescription, updatedAt: new Date() })
      .where(eq(prescriptions.id, id))
      .returning();
    return updatedPrescription;
  }

  async deletePrescription(id: string): Promise<void> {
    await db.delete(prescriptions).where(eq(prescriptions.id, id));
  }

  // Invoice operations
  async getInvoices(): Promise<any[]> {
    return await db
      .select({
        id: invoices.id,
        invoiceNumber: invoices.invoiceNumber,
        patientId: invoices.patientId,
        totalAmount: invoices.totalAmount,
        taxAmount: invoices.taxAmount,
        discountAmount: invoices.discountAmount,
        status: invoices.status,
        issueDate: invoices.issueDate,
        dueDate: invoices.dueDate,
        paidDate: invoices.paidDate,
        createdBy: invoices.createdBy,
        printCount: invoices.printCount,
        notes: invoices.notes,
        createdAt: invoices.createdAt,
        updatedAt: invoices.updatedAt,
        patient: {
          id: patients.id,
          patientId: patients.patientId,
          firstName: patients.firstName,
          lastName: patients.lastName,
          email: patients.email,
          phone: patients.phone,
          address: patients.address,
          dateOfBirth: patients.dateOfBirth,
          gender: patients.gender,
        },
      })
      .from(invoices)
      .leftJoin(patients, eq(invoices.patientId, patients.id))
      .orderBy(desc(invoices.createdAt));
  }

  async getInvoice(id: string): Promise<any | undefined> {
    const [invoice] = await db
      .select({
        id: invoices.id,
        invoiceNumber: invoices.invoiceNumber,
        patientId: invoices.patientId,
        totalAmount: invoices.totalAmount,
        taxAmount: invoices.taxAmount,
        discountAmount: invoices.discountAmount,
        status: invoices.status,
        issueDate: invoices.issueDate,
        dueDate: invoices.dueDate,
        paidDate: invoices.paidDate,
        createdBy: invoices.createdBy,
        printCount: invoices.printCount,
        notes: invoices.notes,
        createdAt: invoices.createdAt,
        updatedAt: invoices.updatedAt,
        patient: {
          id: patients.id,
          patientId: patients.patientId,
          firstName: patients.firstName,
          lastName: patients.lastName,
          phone: patients.phone,
          email: patients.email,
          address: patients.address,
          dateOfBirth: patients.dateOfBirth,
          gender: patients.gender,
        },
      })
      .from(invoices)
      .leftJoin(patients, eq(invoices.patientId, patients.id))
      .where(eq(invoices.id, id));

    if (!invoice) return undefined;

    const items = await db
      .select({
        id: invoiceItems.id,
        quantity: invoiceItems.quantity,
        unitPrice: invoiceItems.unitPrice,
        totalPrice: invoiceItems.totalPrice,
        medication: {
          id: medications.id,
          name: medications.name,
          strength: medications.strength,
          dosageForm: medications.dosageForm,
        },
      })
      .from(invoiceItems)
      .leftJoin(medications, eq(invoiceItems.medicationId, medications.id))
      .where(eq(invoiceItems.invoiceId, id));

    return { ...invoice, items };
  }

  async createInvoice(invoice: InsertInvoice, items: InsertInvoiceItem[]): Promise<Invoice> {
    const [newInvoice] = await db.insert(invoices).values(invoice).returning();
    
    if (items.length > 0) {
      const itemsWithInvoiceId = items.map(item => ({
        ...item,
        invoiceId: newInvoice.id,
      }));
      await db.insert(invoiceItems).values(itemsWithInvoiceId);
    }
    
    return newInvoice;
  }

  async updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice> {
    const [updatedInvoice] = await db
      .update(invoices)
      .set({ ...invoice, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    return updatedInvoice;
  }

  async getInvoicesByCreatedBy(userId: string): Promise<Invoice[]> {
    return await db.select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      patientId: invoices.patientId,
      totalAmount: invoices.totalAmount,
      taxAmount: invoices.taxAmount,
      discountAmount: invoices.discountAmount,
      status: invoices.status,
      issueDate: invoices.issueDate,
      dueDate: invoices.dueDate,
      paidDate: invoices.paidDate,
      createdBy: invoices.createdBy,
      printCount: invoices.printCount,
      notes: invoices.notes,
      createdAt: invoices.createdAt,
      updatedAt: invoices.updatedAt,
      patient: {
        id: patients.id,
        patientId: patients.patientId,
        firstName: patients.firstName,
        lastName: patients.lastName,
        email: patients.email,
        phone: patients.phone,
        address: patients.address,
        dateOfBirth: patients.dateOfBirth,
        gender: patients.gender,
      }
    })
    .from(invoices)
    .leftJoin(patients, eq(invoices.patientId, patients.id))
    .where(eq(invoices.createdBy, userId))
    .orderBy(desc(invoices.createdAt));
  }

  async deleteInvoice(id: string): Promise<void> {
    await db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id));
    await db.delete(invoices).where(eq(invoices.id, id));
  }

  // Dashboard statistics
  async getDashboardStats(): Promise<{
    totalMedications: number;
    activePrescriptions: number;
    totalPatients: number;
    monthlyRevenue: number;
  }> {
    const [medicationCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(medications);

    const [prescriptionCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(prescriptions)
      .where(sql`${prescriptions.status} IN ('pending', 'processing')`);

    const [patientCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(patients);

    const currentMonth = new Date();
    currentMonth.setDate(1);
    const [revenueResult] = await db
      .select({ 
        revenue: sql<number>`COALESCE(SUM(${invoices.totalAmount}), 0)` 
      })
      .from(invoices)
      .where(
        and(
          eq(invoices.status, 'paid'),
          sql`${invoices.paidDate} >= ${currentMonth.toISOString()}`
        )
      );

    return {
      totalMedications: medicationCount.count,
      activePrescriptions: prescriptionCount.count,
      totalPatients: patientCount.count,
      monthlyRevenue: Number(revenueResult.revenue) || 0,
    };
  }
}

export const storage = new DatabaseStorage();
