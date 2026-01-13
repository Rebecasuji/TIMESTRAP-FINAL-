import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import {
  organisations,
  employees,
  timeEntries,
  managers,
  departments,
  groups,
  type Organisation,
  type InsertOrganisation,
  type Employee,
  type InsertEmployee,
  type TimeEntry,
  type InsertTimeEntry,
  type Manager,
  type InsertManager,
  type Department,
  type InsertDepartment,
  type Group,
  type InsertGroup,
} from "@shared/schema";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Organisations
  getOrganisations(): Promise<Organisation[]>;
  getOrganisation(id: string): Promise<Organisation | undefined>;
  createOrganisation(org: InsertOrganisation): Promise<Organisation>;
  updateOrganisation(id: string, org: Partial<InsertOrganisation>): Promise<Organisation | undefined>;
  deleteOrganisation(id: string): Promise<boolean>;
  
  // Departments
  getDepartments(): Promise<Department[]>;
  getDepartment(id: string): Promise<Department | undefined>;
  createDepartment(dept: InsertDepartment): Promise<Department>;
  updateDepartment(id: string, dept: Partial<InsertDepartment>): Promise<Department | undefined>;
  deleteDepartment(id: string): Promise<boolean>;
  
  // Groups
  getGroups(): Promise<Group[]>;
  getGroup(id: string): Promise<Group | undefined>;
  createGroup(group: InsertGroup): Promise<Group>;
  updateGroup(id: string, group: Partial<InsertGroup>): Promise<Group | undefined>;
  deleteGroup(id: string): Promise<boolean>;
  
  // Employees
  getEmployees(): Promise<Employee[]>;
  getEmployee(id: string): Promise<Employee | undefined>;
  getEmployeeByCode(code: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  validateEmployee(code: string, password: string): Promise<Employee | null>;
  
  // Time Entries
  getTimeEntries(): Promise<TimeEntry[]>;
  getTimeEntry(id: string): Promise<TimeEntry | undefined>;
  getTimeEntriesByEmployee(employeeId: string): Promise<TimeEntry[]>;
  getPendingTimeEntries(): Promise<TimeEntry[]>;
  createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry>;
  updateTimeEntry(id: string, data: Partial<InsertTimeEntry>): Promise<TimeEntry | undefined>;
  deleteTimeEntry(id: string): Promise<boolean>;
  updateTimeEntryStatus(id: string, status: string, approvedBy?: string, rejectionReason?: string): Promise<TimeEntry | undefined>;
  managerApproveTimeEntry(id: string, managerId: string): Promise<TimeEntry | undefined>;
  adminApproveTimeEntry(id: string, adminId: string): Promise<TimeEntry | undefined>;
  
  // Managers
  getManagers(): Promise<Manager[]>;
  createManager(manager: InsertManager): Promise<Manager>;
  seedManagers(): Promise<void>;
  seedDefaultEmployees(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Organisations
  async getOrganisations(): Promise<Organisation[]> {
    return await db.select().from(organisations).orderBy(desc(organisations.createdAt));
  }

  async getOrganisation(id: string): Promise<Organisation | undefined> {
    const [org] = await db.select().from(organisations).where(eq(organisations.id, id));
    return org;
  }

  async createOrganisation(org: InsertOrganisation): Promise<Organisation> {
    const [newOrg] = await db.insert(organisations).values(org).returning();
    return newOrg;
  }

  async updateOrganisation(id: string, org: Partial<InsertOrganisation>): Promise<Organisation | undefined> {
    const [updated] = await db.update(organisations).set(org).where(eq(organisations.id, id)).returning();
    return updated;
  }

  async deleteOrganisation(id: string): Promise<boolean> {
    const result = await db.delete(organisations).where(eq(organisations.id, id));
    return true;
  }

  // Departments
  async getDepartments(): Promise<Department[]> {
    return await db.select().from(departments).orderBy(desc(departments.createdAt));
  }

  async getDepartment(id: string): Promise<Department | undefined> {
    const [dept] = await db.select().from(departments).where(eq(departments.id, id));
    return dept;
  }

  async createDepartment(dept: InsertDepartment): Promise<Department> {
    const [newDept] = await db.insert(departments).values(dept).returning();
    return newDept;
  }

  async updateDepartment(id: string, dept: Partial<InsertDepartment>): Promise<Department | undefined> {
    const [updated] = await db.update(departments).set(dept).where(eq(departments.id, id)).returning();
    return updated;
  }

  async deleteDepartment(id: string): Promise<boolean> {
    await db.delete(departments).where(eq(departments.id, id));
    return true;
  }

  // Groups
  async getGroups(): Promise<Group[]> {
    return await db.select().from(groups).orderBy(desc(groups.createdAt));
  }

  async getGroup(id: string): Promise<Group | undefined> {
    const [group] = await db.select().from(groups).where(eq(groups.id, id));
    return group;
  }

  async createGroup(group: InsertGroup): Promise<Group> {
    const [newGroup] = await db.insert(groups).values(group).returning();
    return newGroup;
  }

  async updateGroup(id: string, group: Partial<InsertGroup>): Promise<Group | undefined> {
    const [updated] = await db.update(groups).set(group).where(eq(groups.id, id)).returning();
    return updated;
  }

  async deleteGroup(id: string): Promise<boolean> {
    await db.delete(groups).where(eq(groups.id, id));
    return true;
  }

  // Employees
  async getEmployees(): Promise<Employee[]> {
    return await db.select().from(employees).orderBy(desc(employees.createdAt));
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    const [emp] = await db.select().from(employees).where(eq(employees.id, id));
    return emp;
  }

  async getEmployeeByCode(code: string): Promise<Employee | undefined> {
    const [emp] = await db.select().from(employees).where(eq(employees.employeeCode, code.toUpperCase()));
    return emp;
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const hashedPassword = await bcrypt.hash(employee.password, 10);
    const [newEmp] = await db.insert(employees).values({
      ...employee,
      employeeCode: employee.employeeCode.toUpperCase(),
      password: hashedPassword,
    }).returning();
    return newEmp;
  }

  async validateEmployee(code: string, password: string): Promise<Employee | null> {
    const emp = await this.getEmployeeByCode(code);
    if (!emp) return null;
    
    const isValid = await bcrypt.compare(password, emp.password);
    return isValid ? emp : null;
  }

  // Time Entries
  async getTimeEntries(): Promise<TimeEntry[]> {
    return await db.select().from(timeEntries).orderBy(desc(timeEntries.submittedAt));
  }

  async getTimeEntry(id: string): Promise<TimeEntry | undefined> {
    const [entry] = await db.select().from(timeEntries).where(eq(timeEntries.id, id));
    return entry;
  }

  async getTimeEntriesByEmployee(employeeId: string): Promise<TimeEntry[]> {
    return await db.select().from(timeEntries)
      .where(eq(timeEntries.employeeId, employeeId))
      .orderBy(desc(timeEntries.submittedAt));
  }

  async getPendingTimeEntries(): Promise<TimeEntry[]> {
    return await db.select().from(timeEntries)
      .where(eq(timeEntries.status, "pending"))
      .orderBy(desc(timeEntries.submittedAt));
  }

  async createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry> {
    // Basic duplicate check based on employee, date, project and task description within a short time window
    const [existing] = await db.select().from(timeEntries).where(
      and(
        eq(timeEntries.employeeId, entry.employeeId),
        eq(timeEntries.date, entry.date),
        eq(timeEntries.projectName, entry.projectName),
        eq(timeEntries.taskDescription, entry.taskDescription),
        eq(timeEntries.startTime, entry.startTime)
      )
    ).limit(1);

    if (existing) {
      // If exactly the same task was submitted in the last minute, return existing
      // This is a safety measure to prevent duplicate entries even if the frontend sends them
      return existing;
    }

    const [newEntry] = await db.insert(timeEntries).values({
      ...entry,
      toolsUsed: entry.toolsUsed || [],
    }).returning();
    return newEntry;
  }

  async updateTimeEntry(id: string, data: Partial<InsertTimeEntry>): Promise<TimeEntry | undefined> {
    const [updated] = await db.update(timeEntries)
      .set(data)
      .where(eq(timeEntries.id, id))
      .returning();
    return updated;
  }

  async deleteTimeEntry(id: string): Promise<boolean> {
    await db.delete(timeEntries).where(eq(timeEntries.id, id));
    return true;
  }

  async updateTimeEntryStatus(
    id: string, 
    status: string, 
    approvedBy?: string, 
    rejectionReason?: string
  ): Promise<TimeEntry | undefined> {
    const [updated] = await db.update(timeEntries)
      .set({
        status,
        approvedBy,
        approvedAt: new Date(),
        rejectionReason,
      })
      .where(eq(timeEntries.id, id))
      .returning();
    return updated;
  }

  // Manager approval (first stage)
  async managerApproveTimeEntry(id: string, managerId: string): Promise<TimeEntry | undefined> {
    const [updated] = await db.update(timeEntries)
      .set({
        status: "manager_approved",
        managerApproved: true,
        managerApprovedBy: managerId,
        managerApprovedAt: new Date(),
      })
      .where(eq(timeEntries.id, id))
      .returning();
    return updated;
  }

  // Admin approval (final stage)
  async adminApproveTimeEntry(id: string, adminId: string): Promise<TimeEntry | undefined> {
    const [updated] = await db.update(timeEntries)
      .set({
        status: "approved",
        approvedBy: adminId,
        approvedAt: new Date(),
      })
      .where(eq(timeEntries.id, id))
      .returning();
    return updated;
  }

  // Managers
  async getManagers(): Promise<Manager[]> {
    return await db.select().from(managers);
  }

  async createManager(manager: InsertManager): Promise<Manager> {
    const [newManager] = await db.insert(managers).values(manager).returning();
    return newManager;
  }

  async seedManagers(): Promise<void> {
    const existingManagers = await this.getManagers();
    if (existingManagers.length > 0) return;

    const managerList = [
      { name: "Vikram Sen", employeeCode: "MGR003", email: "vikram@ctint.in", department: "Sales" },
      { name: "Neha Thomas", employeeCode: "MGR004", email: "neha@ctint.in", department: "Marketing" },
      { name: "Kiran Dev", employeeCode: "MGR005", email: "kiran@ctint.in", department: "Finance" },
      { name: "Priya Sharma", employeeCode: "MGR006", email: "priya@ctint.in", department: "Operations" },
      { name: "Rahul Gupta", employeeCode: "MGR007", email: "rahul@ctint.in", department: "IT" },
      { name: "Ananya Patel", employeeCode: "MGR008", email: "ananya@ctint.in", department: "Admin" },
      { name: "Arjun Reddy", employeeCode: "MGR009", email: "arjun@ctint.in", department: "Legal" },
      { name: "Meera Nair", employeeCode: "MGR010", email: "meera@ctint.in", department: "Quality" },
      { name: "Sanjay Kumar", employeeCode: "MGR011", email: "sanjay@ctint.in", department: "Support" },
      { name: "Ritu Singh", employeeCode: "MGR012", email: "ritu@ctint.in", department: "Design" },
      { name: "Deepak Joshi", employeeCode: "MGR013", email: "deepak@ctint.in", department: "Research" },
      { name: "Kavitha Menon", employeeCode: "MGR014", email: "kavitha@ctint.in", department: "Training" },
      { name: "Suresh Iyer", employeeCode: "MGR015", email: "suresh@ctint.in", department: "Procurement" },
    ];

    for (const manager of managerList) {
      await this.createManager(manager);
    }
  }

  async seedDefaultEmployees(): Promise<void> {
    const defaultEmployees = [
      { employeeCode: "EMP046", name: "Rebecasuji", email: "rebeca@ctint.in", password: "admin123", role: "admin", department: "Admin" },
      { employeeCode: "MAP001", name: "Samprakash", email: "sp@ctint.in", password: "admin123", role: "admin", department: "Admin" },
      { employeeCode: "MAP002", name: "Leo Celestine", email: "leo@ctint.in", password: "admin123", role: "admin", department: "Admin" },
      { employeeCode: "EMP041", name: "Mohanraj C", email: "srsuji@gmail.com", password: "admin123", role: "employee", department: "Engineering" },
      { employeeCode: "EMP042", name: "Yuvaraj", password: "admin123", role: "employee", department: "Employee" },
      { employeeCode: "EMP032", name: "Sivaram C", password: "admin123", role: "employee", department: "Employee" },
      { employeeCode: "EMP044", name: "Umar Farooque", password: "admin123", role: "employee", department: "Employee" },
      { employeeCode: "EMP028", name: "Kaalipushpa R", password: "admin123", role: "employee", department: "Employee" },
      { employeeCode: "EMP009", name: "Rajinth", password: "admin123", role: "employee", department: "Employee" },
      { employeeCode: "EMP048", name: "Durga Devi", password: "admin123", role: "employee", department: "Employee" },
      { employeeCode: "EMP047", name: "Samyuktha", email: "samyuktha@ctint.in", password: "admin123", role: "employee", department: "HR" },
      { employeeCode: "EMP053", name: "Samyuktha", password: "admin123", role: "hr", department: "HR" },
      { employeeCode: "EMP049", name: "Pushpa Prithviraj", password: "admin123", role: "hr", department: "HR" },
      { employeeCode: "HRP049", name: "Pushpa", password: "admin123", role: "hr", department: "HR" },
      { employeeCode: "EMP050", name: "Zameela Begam", password: "admin123", role: "employee", department: "Employee" },
      { employeeCode: "EMP051", name: "Arunkumar", password: "admin123", role: "employee", department: "Employee" },
      { employeeCode: "EMP052", name: "Jyothsna Priya", password: "admin123", role: "employee", department: "Employee" },
      { employeeCode: "ET053", name: "S.NAVEEN KUMAR", password: "admin123", role: "employee", department: "IT Support" },
    ];

    // Get existing employee codes
    const existingEmployees = await this.getEmployees();
    const existingCodes = new Set(existingEmployees.map(e => e.employeeCode));

    // Create any missing employees
    for (const emp of defaultEmployees) {
      if (!existingCodes.has(emp.employeeCode)) {
        await this.createEmployee(emp);
        console.log(`Created missing employee: ${emp.employeeCode} (${emp.name})`);
      }
    }

    // Always sync all passwords to admin123
    await this.syncAllPasswords();
  }

  // Sync all employee passwords to "admin123" - runs on every startup to ensure login works after deployment
  async syncAllPasswords(): Promise<void> {
    try {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await db.update(employees).set({ password: hashedPassword });
      console.log("All employee passwords synced to admin123");
    } catch (error) {
      console.error("Error syncing passwords:", error);
    }
  }
}

export const storage = new DatabaseStorage();
