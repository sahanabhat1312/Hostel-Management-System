# Hostel Management System

A full-stack web-based mini project developed using Java, Spring Boot, Spring Data JPA, H2 Database (no MySQL), HTML5, CSS3, Bootstrap 5, and JavaScript.

## Features

- Main administration portal with quick navigation tiles for managing hostel residents and fee reports
- Add new student records with automatic student ID generation
- View all hostel student details in a structured, responsive table
- Update existing student room and fee information
- Delete student records with confirmation
- Search and filter pending fee records by Student ID
- Search and filter pending fee records by Admission Date
- View all students with pending fee balances along with total record count
- Automatic balance calculation and visual distinction between pending fees and cleared fees
- Input validation for student details, room number, admission date, and fee amounts
- Success and alert notifications when records are added, updated, deleted, or queried
- Clean, soft, responsive user interface styled with a white & pastel professional dashboard theme
- H2 file-based database for persistent storage of student records

## Requirements

- JDK 21 or later (according to project configuration)
- Eclipse IDE / Spring Tool Suite (STS)
- Maven
- Internet connection for the first Maven dependency download and Bootstrap / Google Fonts CDN

## Import into Eclipse / Spring Tool Suite

1. Clone or download the project from GitHub.
2. Open Eclipse IDE / Spring Tool Suite (STS).
3. Select **File → Import → Maven → Existing Maven Projects**.
4. Browse to the extracted `hostel-management-system` folder.
5. Select `pom.xml` and click **Finish**.
6. If required, right-click the project → **Maven → Update Project**.

## Run the Project

1. Open `HostelManagementSystemApplication.java`.
2. Right-click → **Run As → Spring Boot App**.
3. Wait until the Console shows that the application has started on port `8080`.
4. Open `http://localhost:8080/` in Chrome.
5. The Hostel Administration Portal will appear.

## Main Dashboard

The portal provides centralized navigation to all hostel resident and fee management operations:

- **Add Student:** Register a new hostel resident with room number, admission date, fees paid, and pending fees.
- **View Records:** Browse all resident records, edit details, or delete entries.
- **Pending Fees:** Check outstanding fee balances by Student ID, Admission Date, or view all pending fee records.

## H2 Database

The project uses an embedded file-based H2 database. No MySQL installation, MySQL Workbench, database creation, or external database server is required.

**Database Configuration:**

- **Database:** H2
- **JDBC URL:** `jdbc:h2:file:./data/hostel_db`
- **User Name:** `sa`
- **Password:** *(leave blank)*

**H2 Console:** `http://localhost:8080/h2-console` *(enabled for local development; disabled in production cloud deployment)*

The `hostel_students` table is managed automatically through Spring Data JPA and Hibernate.

## REST API Endpoints

**Base URL:** `/api/students` *(adjust if your controller uses a different path)*

| Operation | Method | URL |
| :--- | :--- | :--- |
| Add student | `POST` | `/api/students` |
| View all students | `GET` | `/api/students` |
| View student by ID | `GET` | `/api/students/{id}` |
| Update student | `PUT` | `/api/students/{id}` |
| Delete student | `DELETE` | `/api/students/{id}` |
| View all pending fees | `GET` | `/api/students/pending-fees` |
| Filter pending fees by Student ID | `GET` | `/api/students/pending-fees/student/{id}` |
| Filter pending fees by Admission Date | `GET` | `/api/students/pending-fees/date` |

## Student Details

Each hostel student record contains:

- Student ID (Auto-generated)
- Student Name
- Room Number
- Admission Date
- Fees Paid
- Pending Fees

## Before Project Evaluation

1. Open the Hostel Administration Portal (`http://localhost:8080/` or the live Render URL).
2. Click **Add Student**, register a new resident, and verify the confirmation message and auto-generated Student ID.
3. Open **View Records** and verify the newly added student appears in the table.
4. Edit an existing student's room number or fee payment and confirm the updated balance.
5. Delete a test student record and verify it is removed from the list.
6. Open **Pending Fees** and test searching by Student ID, filtering by Admission Date, and clicking **View All Pending Fees Details**.

## 🚀 Live Demo

Click here to access the live deployed application:

- [Hostel Management System - Live Demo](https://hostel-management-system-wvrv.onrender.com)

## GitHub Repository

- [Hostel Management System - Source Code](https://github.com/sahanabhat1312/Hostel-Management-System)



# Hostel Management System

## 1. Dashboard
![Dashboard](Dashboard.png)

## 2. Add Student
![Add Student](AddStudent.png)

## 3. View Records
![View Records](ViewRecords.png)

## 4. Edit Student
![Edit Student](EditStudent.png)

## 5. Report 1 - Pending Fees by Student ID
![Report 1](PendingFeesByID.png)

## 6. Report 2 - Pending Fees by Admission Date
![Report 2](PendingFeesByDate.png)

## 7. Report 3 - View All Pending Fees
![Report 3](AllPendingFees.png)

### 6. Pending Fees – Filter by Admission Date
![Pending Fees by Date](PendingFeesByDate.png)

### 7. View All Pending Fees Details
![All Pending Fees](AllPendingFees.png)

