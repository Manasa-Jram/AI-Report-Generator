// ─────────────────────────────────────────────────────────
//  Database Setup — seeds all tables with rich mock data
//  Tables: TRANSACTION, CUSTOMER (Finance)
//          PATIENT, DOCTOR, APPOINTMENT, BILL, LAB_RESULT (Healthcare)
//          INSURANCE_CLAIMS (Insurance)
//  Run once : node db/setup.js
//  Auto-runs: on server start if db/report.db missing
// ─────────────────────────────────────────────────────────

const Database = require('better-sqlite3');
const path     = require('path');

const DB_PATH = path.join(__dirname, 'report.db');

function createAndInsert(db, tableName, rows) {
  if (!rows.length) return;
  const cols  = Object.keys(rows[0]);
  const safe  = cols.map(c => `"${c.replace(/[^a-zA-Z0-9_]/g,'_')}"`);
  db.prepare(`DROP TABLE IF EXISTS "${tableName}"`).run();
  db.prepare(`CREATE TABLE "${tableName}" (${safe.map(c => `${c} TEXT`).join(', ')})`).run();
  const ph  = cols.map(() => '?').join(', ');
  const ins = db.prepare(`INSERT INTO "${tableName}" VALUES (${ph})`);
  db.transaction(data => { for (const r of data) ins.run(cols.map(c => r[c] == null ? null : String(r[c]))); })(rows);
  console.log(`  ✔  ${tableName}: ${rows.length} rows`);
}

function setup() {
  console.log('\n📦  Seeding database…');
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  // ════════════════════════════════════════════════════
  //  HEALTHCARE
  // ════════════════════════════════════════════════════

  const PATIENTS = [
    { PatientID:'P1001', PatientName:'John Smith',       Gender:'Male',   Age:45, City:'New York',     Phone:'212-555-0101', BloodGroup:'O+',  Email:'john.smith@email.com',      InsuranceProvider:'BlueCross',   InsurancePolicyNo:'BC-10011', EmergencyContact:'Jane Smith',    RegistrationDate:'2025-01-10', MedicalHistory:'Hypertension, Type 2 Diabetes' },
    { PatientID:'P1002', PatientName:'Emily Davis',      Gender:'Female', Age:32, City:'Chicago',      Phone:'312-555-0102', BloodGroup:'A+',  Email:'emily.davis@email.com',     InsuranceProvider:'Aetna',       InsurancePolicyNo:'AE-20022', EmergencyContact:'Tom Davis',     RegistrationDate:'2025-02-05', MedicalHistory:'Migraines' },
    { PatientID:'P1003', PatientName:'Michael Brown',    Gender:'Male',   Age:58, City:'Dallas',       Phone:'214-555-0103', BloodGroup:'B+',  Email:'m.brown@email.com',         InsuranceProvider:'Cigna',       InsurancePolicyNo:'CG-30033', EmergencyContact:'Lisa Brown',    RegistrationDate:'2025-03-18', MedicalHistory:'Osteoarthritis, Hypertension' },
    { PatientID:'P1004', PatientName:'Sophia Wilson',    Gender:'Female', Age:27, City:'Boston',       Phone:'617-555-0104', BloodGroup:'AB+', Email:'sophia.w@email.com',        InsuranceProvider:'UnitedHealth', InsurancePolicyNo:'UH-40044', EmergencyContact:'Mark Wilson',   RegistrationDate:'2025-04-12', MedicalHistory:'Asthma' },
    { PatientID:'P1005', PatientName:'Daniel Lee',       Gender:'Male',   Age:39, City:'Seattle',      Phone:'206-555-0105', BloodGroup:'O-',  Email:'daniel.lee@email.com',      InsuranceProvider:'BlueCross',   InsurancePolicyNo:'BC-50055', EmergencyContact:'Amy Lee',       RegistrationDate:'2025-05-01', MedicalHistory:'None' },
    { PatientID:'P1006', PatientName:'Olivia Martinez',  Gender:'Female', Age:51, City:'Miami',        Phone:'305-555-0106', BloodGroup:'A-',  Email:'o.martinez@email.com',      InsuranceProvider:'Humana',      InsurancePolicyNo:'HU-60066', EmergencyContact:'Carlos Martinez',RegistrationDate:'2025-05-20', MedicalHistory:'Type 2 Diabetes, High Cholesterol' },
    { PatientID:'P1007', PatientName:'James Anderson',   Gender:'Male',   Age:64, City:'Phoenix',      Phone:'602-555-0107', BloodGroup:'B-',  Email:'j.anderson@email.com',      InsuranceProvider:'Medicare',    InsurancePolicyNo:'MC-70077', EmergencyContact:'Ruth Anderson', RegistrationDate:'2025-06-03', MedicalHistory:'Coronary Artery Disease, COPD' },
    { PatientID:'P1008', PatientName:'Isabella Thomas',  Gender:'Female', Age:29, City:'Houston',      Phone:'713-555-0108', BloodGroup:'O+',  Email:'i.thomas@email.com',        InsuranceProvider:'Aetna',       InsurancePolicyNo:'AE-80088', EmergencyContact:'Bob Thomas',    RegistrationDate:'2025-06-15', MedicalHistory:'Anxiety' },
    { PatientID:'P1009', PatientName:'Liam Jackson',     Gender:'Male',   Age:47, City:'Philadelphia', Phone:'215-555-0109', BloodGroup:'AB-', Email:'l.jackson@email.com',       InsuranceProvider:'Cigna',       InsurancePolicyNo:'CG-90099', EmergencyContact:'Sara Jackson',  RegistrationDate:'2025-07-01', MedicalHistory:'Rheumatoid Arthritis' },
    { PatientID:'P1010', PatientName:'Mia Harris',       Gender:'Female', Age:36, City:'San Antonio',  Phone:'210-555-0110', BloodGroup:'A+',  Email:'mia.harris@email.com',      InsuranceProvider:'UnitedHealth', InsurancePolicyNo:'UH-10100', EmergencyContact:'Peter Harris',  RegistrationDate:'2025-07-14', MedicalHistory:'PCOS, Anemia' },
    { PatientID:'P1011', PatientName:'Noah Clark',       Gender:'Male',   Age:22, City:'San Diego',    Phone:'619-555-0111', BloodGroup:'O+',  Email:'noah.clark@email.com',      InsuranceProvider:'BlueCross',   InsurancePolicyNo:'BC-11011', EmergencyContact:'Beth Clark',    RegistrationDate:'2025-07-25', MedicalHistory:'None' },
    { PatientID:'P1012', PatientName:'Charlotte Lewis',  Gender:'Female', Age:55, City:'Denver',       Phone:'720-555-0112', BloodGroup:'B+',  Email:'c.lewis@email.com',         InsuranceProvider:'Humana',      InsurancePolicyNo:'HU-12012', EmergencyContact:'Greg Lewis',    RegistrationDate:'2025-08-08', MedicalHistory:'Hypothyroidism, Hypertension' },
    { PatientID:'P1013', PatientName:'William Robinson', Gender:'Male',   Age:43, City:'Jacksonville', Phone:'904-555-0113', BloodGroup:'A+',  Email:'w.robinson@email.com',      InsuranceProvider:'Cigna',       InsurancePolicyNo:'CG-13013', EmergencyContact:'Diane Robinson',RegistrationDate:'2025-08-22', MedicalHistory:'Back Pain' },
    { PatientID:'P1014', PatientName:'Amelia Walker',    Gender:'Female', Age:31, City:'Austin',       Phone:'512-555-0114', BloodGroup:'O+',  Email:'a.walker@email.com',        InsuranceProvider:'Aetna',       InsurancePolicyNo:'AE-14014', EmergencyContact:'Jake Walker',   RegistrationDate:'2025-09-05', MedicalHistory:'None' },
    { PatientID:'P1015', PatientName:'Benjamin Hall',    Gender:'Male',   Age:67, City:'Columbus',     Phone:'614-555-0115', BloodGroup:'A-',  Email:'b.hall@email.com',          InsuranceProvider:'Medicare',    InsurancePolicyNo:'MC-15015', EmergencyContact:'Carol Hall',    RegistrationDate:'2025-09-19', MedicalHistory:'Parkinson\'s, Hypertension' },
    { PatientID:'P1016', PatientName:'Evelyn Young',     Gender:'Female', Age:44, City:'Charlotte',    Phone:'704-555-0116', BloodGroup:'B+',  Email:'e.young@email.com',         InsuranceProvider:'BlueCross',   InsurancePolicyNo:'BC-16016', EmergencyContact:'Tom Young',     RegistrationDate:'2025-10-01', MedicalHistory:'Fibromyalgia' },
    { PatientID:'P1017', PatientName:'Lucas Allen',      Gender:'Male',   Age:35, City:'Indianapolis', Phone:'317-555-0117', BloodGroup:'O+',  Email:'l.allen@email.com',         InsuranceProvider:'UnitedHealth', InsurancePolicyNo:'UH-17017', EmergencyContact:'Nina Allen',    RegistrationDate:'2025-10-14', MedicalHistory:'None' },
    { PatientID:'P1018', PatientName:'Harper King',      Gender:'Female', Age:26, City:'San Francisco',Phone:'415-555-0118', BloodGroup:'AB+', Email:'h.king@email.com',          InsuranceProvider:'Cigna',       InsurancePolicyNo:'CG-18018', EmergencyContact:'Sam King',      RegistrationDate:'2025-11-02', MedicalHistory:'Eczema' },
    { PatientID:'P1019', PatientName:'Henry Scott',      Gender:'Male',   Age:52, City:'Fort Worth',   Phone:'817-555-0119', BloodGroup:'A+',  Email:'h.scott@email.com',         InsuranceProvider:'Humana',      InsurancePolicyNo:'HU-19019', EmergencyContact:'Gail Scott',    RegistrationDate:'2025-11-18', MedicalHistory:'Type 2 Diabetes, Obesity' },
    { PatientID:'P1020', PatientName:'Scarlett Green',   Gender:'Female', Age:38, City:'Memphis',      Phone:'901-555-0120', BloodGroup:'O-',  Email:'s.green@email.com',         InsuranceProvider:'BlueCross',   InsurancePolicyNo:'BC-20020', EmergencyContact:'Mark Green',    RegistrationDate:'2025-12-01', MedicalHistory:'Lupus' },
  ];

  const DOCTORS = [
    { DoctorID:'D101', DoctorName:'Dr. James Wilson',    Specialization:'Cardiology',      Department:'Cardiology',      ExperienceYears:12, Qualification:'MD, FACC', ConsultationFee:150, AvailableDays:'Mon,Wed,Fri', Hospital:'City Medical Center' },
    { DoctorID:'D102', DoctorName:'Dr. Sarah Lee',       Specialization:'Neurology',       Department:'Neurology',       ExperienceYears:8,  Qualification:'MD, PhD',  ConsultationFee:200, AvailableDays:'Tue,Thu',     Hospital:'City Medical Center' },
    { DoctorID:'D103', DoctorName:'Dr. David Miller',    Specialization:'Orthopedics',     Department:'Orthopedics',     ExperienceYears:15, Qualification:'MS Ortho', ConsultationFee:180, AvailableDays:'Mon,Tue,Thu', Hospital:'Northside Hospital' },
    { DoctorID:'D104', DoctorName:'Dr. Anna Brown',      Specialization:'Pediatrics',      Department:'Pediatrics',      ExperienceYears:10, Qualification:'MD, DCH',  ConsultationFee:120, AvailableDays:'Mon–Fri',     Hospital:'Children\'s Health' },
    { DoctorID:'D105', DoctorName:'Dr. Robert King',     Specialization:'Dermatology',     Department:'Dermatology',     ExperienceYears:9,  Qualification:'MD, FAAD', ConsultationFee:130, AvailableDays:'Wed,Fri',     Hospital:'City Medical Center' },
    { DoctorID:'D106', DoctorName:'Dr. Priya Sharma',    Specialization:'Endocrinology',   Department:'Internal Medicine',ExperienceYears:11, Qualification:'MD, DM',   ConsultationFee:170, AvailableDays:'Mon,Wed',     Hospital:'Northside Hospital' },
    { DoctorID:'D107', DoctorName:'Dr. Marcus Johnson',  Specialization:'Pulmonology',     Department:'Respiratory',     ExperienceYears:14, Qualification:'MD, FCCP', ConsultationFee:160, AvailableDays:'Tue,Thu,Sat', Hospital:'Regional Medical' },
    { DoctorID:'D108', DoctorName:'Dr. Lisa Nguyen',     Specialization:'Oncology',        Department:'Oncology',        ExperienceYears:16, Qualification:'MD, PhD',  ConsultationFee:250, AvailableDays:'Mon,Thu',     Hospital:'Cancer Care Center' },
    { DoctorID:'D109', DoctorName:'Dr. Kevin Patel',     Specialization:'Gastroenterology',Department:'GI',              ExperienceYears:7,  Qualification:'MD, DM',   ConsultationFee:145, AvailableDays:'Tue,Fri',     Hospital:'City Medical Center' },
    { DoctorID:'D110', DoctorName:'Dr. Rachel Torres',   Specialization:'Psychiatry',      Department:'Mental Health',   ExperienceYears:13, Qualification:'MD, MRCPsych',ConsultationFee:190,AvailableDays:'Mon,Wed,Fri',Hospital:'Behavioral Health' },
  ];

  const APPOINTMENTS = [
    { AppointmentID:'A1001', PatientID:'P1001', DoctorID:'D101', AppointmentDate:'2025-01-15', AppointmentTime:'09:00', Status:'Completed',  ConsultationFee:150, ReasonForVisit:'Chest pain follow-up',       Notes:'BP 140/90, prescribed medication adjustment' },
    { AppointmentID:'A1002', PatientID:'P1002', DoctorID:'D102', AppointmentDate:'2025-02-10', AppointmentTime:'10:30', Status:'Completed',  ConsultationFee:200, ReasonForVisit:'Recurring migraines',         Notes:'MRI ordered, prescribed triptans' },
    { AppointmentID:'A1003', PatientID:'P1003', DoctorID:'D103', AppointmentDate:'2025-02-20', AppointmentTime:'11:00', Status:'Completed',  ConsultationFee:180, ReasonForVisit:'Knee pain',                   Notes:'X-ray shows early arthritis' },
    { AppointmentID:'A1004', PatientID:'P1004', DoctorID:'D104', AppointmentDate:'2025-03-05', AppointmentTime:'14:00', Status:'Completed',  ConsultationFee:120, ReasonForVisit:'Annual checkup',              Notes:'All vitals normal' },
    { AppointmentID:'A1005', PatientID:'P1005', DoctorID:'D105', AppointmentDate:'2025-03-12', AppointmentTime:'15:30', Status:'Cancelled',  ConsultationFee:130, ReasonForVisit:'Skin rash',                   Notes:'Patient no-show' },
    { AppointmentID:'A1006', PatientID:'P1006', DoctorID:'D106', AppointmentDate:'2025-03-20', AppointmentTime:'09:30', Status:'Completed',  ConsultationFee:170, ReasonForVisit:'Diabetes management',         Notes:'HbA1c 7.8, adjusted insulin dose' },
    { AppointmentID:'A1007', PatientID:'P1007', DoctorID:'D101', AppointmentDate:'2025-04-02', AppointmentTime:'10:00', Status:'Completed',  ConsultationFee:150, ReasonForVisit:'Cardiac evaluation',          Notes:'Echo ordered, stable angina' },
    { AppointmentID:'A1008', PatientID:'P1008', DoctorID:'D110', AppointmentDate:'2025-04-10', AppointmentTime:'11:30', Status:'Completed',  ConsultationFee:190, ReasonForVisit:'Anxiety treatment',           Notes:'CBT recommended, prescribed SSRIs' },
    { AppointmentID:'A1009', PatientID:'P1009', DoctorID:'D103', AppointmentDate:'2025-04-18', AppointmentTime:'13:00', Status:'Completed',  ConsultationFee:180, ReasonForVisit:'Joint inflammation',          Notes:'Methotrexate dose reviewed' },
    { AppointmentID:'A1010', PatientID:'P1010', DoctorID:'D106', AppointmentDate:'2025-05-05', AppointmentTime:'09:00', Status:'Completed',  ConsultationFee:170, ReasonForVisit:'Hormone evaluation',          Notes:'Iron supplements prescribed' },
    { AppointmentID:'A1011', PatientID:'P1011', DoctorID:'D104', AppointmentDate:'2025-05-14', AppointmentTime:'10:00', Status:'Completed',  ConsultationFee:120, ReasonForVisit:'Sports injury',               Notes:'Sprained ankle, physiotherapy advised' },
    { AppointmentID:'A1012', PatientID:'P1012', DoctorID:'D106', AppointmentDate:'2025-05-22', AppointmentTime:'14:30', Status:'Completed',  ConsultationFee:170, ReasonForVisit:'Thyroid checkup',             Notes:'TSH elevated, dose increased' },
    { AppointmentID:'A1013', PatientID:'P1013', DoctorID:'D103', AppointmentDate:'2025-06-03', AppointmentTime:'11:00', Status:'Scheduled',  ConsultationFee:180, ReasonForVisit:'Lower back pain',             Notes:'Physiotherapy referral' },
    { AppointmentID:'A1014', PatientID:'P1014', DoctorID:'D109', AppointmentDate:'2025-06-10', AppointmentTime:'09:30', Status:'Completed',  ConsultationFee:145, ReasonForVisit:'Acid reflux',                 Notes:'Endoscopy recommended' },
    { AppointmentID:'A1015', PatientID:'P1015', DoctorID:'D102', AppointmentDate:'2025-06-18', AppointmentTime:'10:00', Status:'Completed',  ConsultationFee:200, ReasonForVisit:'Parkinson\'s follow-up',      Notes:'Medication titrated' },
    { AppointmentID:'A1016', PatientID:'P1016', DoctorID:'D105', AppointmentDate:'2025-07-02', AppointmentTime:'11:30', Status:'Completed',  ConsultationFee:130, ReasonForVisit:'Skin sensitivity',            Notes:'Patch test performed' },
    { AppointmentID:'A1017', PatientID:'P1017', DoctorID:'D107', AppointmentDate:'2025-07-10', AppointmentTime:'13:00', Status:'Scheduled',  ConsultationFee:160, ReasonForVisit:'Breathing difficulty',        Notes:'Spirometry ordered' },
    { AppointmentID:'A1018', PatientID:'P1018', DoctorID:'D105', AppointmentDate:'2025-07-15', AppointmentTime:'14:00', Status:'Completed',  ConsultationFee:130, ReasonForVisit:'Eczema flare-up',             Notes:'Topical steroids prescribed' },
    { AppointmentID:'A1019', PatientID:'P1019', DoctorID:'D106', AppointmentDate:'2025-07-22', AppointmentTime:'09:00', Status:'Completed',  ConsultationFee:170, ReasonForVisit:'Diabetes & weight management', Notes:'Ozempic initiated' },
    { AppointmentID:'A1020', PatientID:'P1020', DoctorID:'D108', AppointmentDate:'2025-08-01', AppointmentTime:'10:30', Status:'Completed',  ConsultationFee:250, ReasonForVisit:'Lupus monitoring',            Notes:'Labs ordered, stable' },
    { AppointmentID:'A1021', PatientID:'P1001', DoctorID:'D101', AppointmentDate:'2025-08-14', AppointmentTime:'09:00', Status:'Completed',  ConsultationFee:150, ReasonForVisit:'Blood pressure review',       Notes:'BP improved 128/82' },
    { AppointmentID:'A1022', PatientID:'P1002', DoctorID:'D102', AppointmentDate:'2025-09-05', AppointmentTime:'10:30', Status:'Completed',  ConsultationFee:200, ReasonForVisit:'Migraine follow-up',          Notes:'Frequency reduced' },
    { AppointmentID:'A1023', PatientID:'P1007', DoctorID:'D101', AppointmentDate:'2025-09-20', AppointmentTime:'11:00', Status:'Completed',  ConsultationFee:150, ReasonForVisit:'Post-procedure review',       Notes:'Stent placement recovery good' },
    { AppointmentID:'A1024', PatientID:'P1006', DoctorID:'D106', AppointmentDate:'2025-10-08', AppointmentTime:'09:30', Status:'Completed',  ConsultationFee:170, ReasonForVisit:'HbA1c recheck',               Notes:'HbA1c 7.2, improving' },
    { AppointmentID:'A1025', PatientID:'P1019', DoctorID:'D109', AppointmentDate:'2025-10-20', AppointmentTime:'14:00', Status:'Scheduled',  ConsultationFee:145, ReasonForVisit:'GI symptoms',                 Notes:'Colonoscopy prep advised' },
    { AppointmentID:'A1026', PatientID:'P1015', DoctorID:'D101', AppointmentDate:'2025-11-05', AppointmentTime:'10:00', Status:'Completed',  ConsultationFee:150, ReasonForVisit:'Cardiac stress test',         Notes:'Mild stress response noted' },
    { AppointmentID:'A1027', PatientID:'P1012', DoctorID:'D108', AppointmentDate:'2025-11-18', AppointmentTime:'11:30', Status:'Completed',  ConsultationFee:250, ReasonForVisit:'Oncology screening',          Notes:'Clear, annual review' },
    { AppointmentID:'A1028', PatientID:'P1016', DoctorID:'D110', AppointmentDate:'2025-12-02', AppointmentTime:'13:00', Status:'Scheduled',  ConsultationFee:190, ReasonForVisit:'Mental health check-in',      Notes:'Continuing CBT' },
    { AppointmentID:'A1029', PatientID:'P1020', DoctorID:'D108', AppointmentDate:'2025-12-10', AppointmentTime:'09:30', Status:'Completed',  ConsultationFee:250, ReasonForVisit:'Lupus flare management',      Notes:'Hydroxychloroquine adjusted' },
    { AppointmentID:'A1030', PatientID:'P1003', DoctorID:'D107', AppointmentDate:'2025-12-20', AppointmentTime:'10:00', Status:'Scheduled',  ConsultationFee:160, ReasonForVisit:'Respiratory assessment',      Notes:'COPD staging' },
  ];

  const BILLS = [
    { BillID:'B1001', AppointmentID:'A1001', PatientID:'P1001', BillDate:'2025-01-15', BillAmount:1250, MedicationCost:280, LaboratoryCost:320, RoomCharges:0,   TotalAmount:1850, PaymentStatus:'Paid',      PaymentMethod:'Credit Card', InsuranceClaim:'Yes', ClaimAmount:1400, OutstandingBalance:450 },
    { BillID:'B1002', AppointmentID:'A1002', PatientID:'P1002', BillDate:'2025-02-10', BillAmount:980,  MedicationCost:150, LaboratoryCost:400, RoomCharges:0,   TotalAmount:1530, PaymentStatus:'Paid',      PaymentMethod:'Cash',        InsuranceClaim:'No',  ClaimAmount:0,    OutstandingBalance:0 },
    { BillID:'B1003', AppointmentID:'A1003', PatientID:'P1003', BillDate:'2025-02-20', BillAmount:1600, MedicationCost:200, LaboratoryCost:250, RoomCharges:0,   TotalAmount:2050, PaymentStatus:'Pending',   PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:1600, OutstandingBalance:450 },
    { BillID:'B1004', AppointmentID:'A1004', PatientID:'P1004', BillDate:'2025-03-05', BillAmount:750,  MedicationCost:80,  LaboratoryCost:120, RoomCharges:0,   TotalAmount:950,  PaymentStatus:'Paid',      PaymentMethod:'UPI',         InsuranceClaim:'No',  ClaimAmount:0,    OutstandingBalance:0 },
    { BillID:'B1005', AppointmentID:'A1005', PatientID:'P1005', BillDate:'2025-03-12', BillAmount:0,    MedicationCost:0,   LaboratoryCost:0,   RoomCharges:0,   TotalAmount:0,    PaymentStatus:'Cancelled',  PaymentMethod:'N/A',         InsuranceClaim:'No',  ClaimAmount:0,    OutstandingBalance:0 },
    { BillID:'B1006', AppointmentID:'A1006', PatientID:'P1006', BillDate:'2025-03-20', BillAmount:1450, MedicationCost:320, LaboratoryCost:280, RoomCharges:0,   TotalAmount:2050, PaymentStatus:'Paid',      PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:1600, OutstandingBalance:450 },
    { BillID:'B1007', AppointmentID:'A1007', PatientID:'P1007', BillDate:'2025-04-02', BillAmount:2200, MedicationCost:450, LaboratoryCost:600, RoomCharges:800, TotalAmount:4050, PaymentStatus:'Partial',   PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:3200, OutstandingBalance:850 },
    { BillID:'B1008', AppointmentID:'A1008', PatientID:'P1008', BillDate:'2025-04-10', BillAmount:850,  MedicationCost:200, LaboratoryCost:0,   RoomCharges:0,   TotalAmount:1050, PaymentStatus:'Paid',      PaymentMethod:'Credit Card', InsuranceClaim:'No',  ClaimAmount:0,    OutstandingBalance:0 },
    { BillID:'B1009', AppointmentID:'A1009', PatientID:'P1009', BillDate:'2025-04-18', BillAmount:1700, MedicationCost:380, LaboratoryCost:220, RoomCharges:0,   TotalAmount:2300, PaymentStatus:'Pending',   PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:1800, OutstandingBalance:500 },
    { BillID:'B1010', AppointmentID:'A1010', PatientID:'P1010', BillDate:'2025-05-05', BillAmount:920,  MedicationCost:140, LaboratoryCost:260, RoomCharges:0,   TotalAmount:1320, PaymentStatus:'Paid',      PaymentMethod:'Debit Card',  InsuranceClaim:'Yes', ClaimAmount:1000, OutstandingBalance:320 },
    { BillID:'B1011', AppointmentID:'A1011', PatientID:'P1011', BillDate:'2025-05-14', BillAmount:680,  MedicationCost:60,  LaboratoryCost:100, RoomCharges:0,   TotalAmount:840,  PaymentStatus:'Paid',      PaymentMethod:'Cash',        InsuranceClaim:'No',  ClaimAmount:0,    OutstandingBalance:0 },
    { BillID:'B1012', AppointmentID:'A1012', PatientID:'P1012', BillDate:'2025-05-22', BillAmount:1100, MedicationCost:240, LaboratoryCost:180, RoomCharges:0,   TotalAmount:1520, PaymentStatus:'Paid',      PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:1200, OutstandingBalance:320 },
    { BillID:'B1013', AppointmentID:'A1013', PatientID:'P1013', BillDate:'2025-06-03', BillAmount:950,  MedicationCost:120, LaboratoryCost:0,   RoomCharges:0,   TotalAmount:1070, PaymentStatus:'Pending',   PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:900,  OutstandingBalance:170 },
    { BillID:'B1014', AppointmentID:'A1014', PatientID:'P1014', BillDate:'2025-06-10', BillAmount:820,  MedicationCost:100, LaboratoryCost:350, RoomCharges:0,   TotalAmount:1270, PaymentStatus:'Paid',      PaymentMethod:'Credit Card', InsuranceClaim:'No',  ClaimAmount:0,    OutstandingBalance:0 },
    { BillID:'B1015', AppointmentID:'A1015', PatientID:'P1015', BillDate:'2025-06-18', BillAmount:1800, MedicationCost:500, LaboratoryCost:200, RoomCharges:600, TotalAmount:3100, PaymentStatus:'Partial',   PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:2500, OutstandingBalance:600 },
    { BillID:'B1016', AppointmentID:'A1016', PatientID:'P1016', BillDate:'2025-07-02', BillAmount:780,  MedicationCost:110, LaboratoryCost:150, RoomCharges:0,   TotalAmount:1040, PaymentStatus:'Paid',      PaymentMethod:'UPI',         InsuranceClaim:'No',  ClaimAmount:0,    OutstandingBalance:0 },
    { BillID:'B1017', AppointmentID:'A1017', PatientID:'P1017', BillDate:'2025-07-10', BillAmount:1050, MedicationCost:0,   LaboratoryCost:450, RoomCharges:0,   TotalAmount:1500, PaymentStatus:'Pending',   PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:1200, OutstandingBalance:300 },
    { BillID:'B1018', AppointmentID:'A1018', PatientID:'P1018', BillDate:'2025-07-15', BillAmount:690,  MedicationCost:95,  LaboratoryCost:80,  RoomCharges:0,   TotalAmount:865,  PaymentStatus:'Paid',      PaymentMethod:'Debit Card',  InsuranceClaim:'No',  ClaimAmount:0,    OutstandingBalance:0 },
    { BillID:'B1019', AppointmentID:'A1019', PatientID:'P1019', BillDate:'2025-07-22', BillAmount:1550, MedicationCost:620, LaboratoryCost:300, RoomCharges:0,   TotalAmount:2470, PaymentStatus:'Paid',      PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:2000, OutstandingBalance:470 },
    { BillID:'B1020', AppointmentID:'A1020', PatientID:'P1020', BillDate:'2025-08-01', BillAmount:2400, MedicationCost:700, LaboratoryCost:500, RoomCharges:800, TotalAmount:4400, PaymentStatus:'Partial',   PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:3500, OutstandingBalance:900 },
    { BillID:'B1021', AppointmentID:'A1021', PatientID:'P1001', BillDate:'2025-08-14', BillAmount:1050, MedicationCost:180, LaboratoryCost:200, RoomCharges:0,   TotalAmount:1430, PaymentStatus:'Paid',      PaymentMethod:'Credit Card', InsuranceClaim:'Yes', ClaimAmount:1100, OutstandingBalance:330 },
    { BillID:'B1022', AppointmentID:'A1022', PatientID:'P1002', BillDate:'2025-09-05', BillAmount:900,  MedicationCost:130, LaboratoryCost:0,   RoomCharges:0,   TotalAmount:1030, PaymentStatus:'Paid',      PaymentMethod:'Cash',        InsuranceClaim:'No',  ClaimAmount:0,    OutstandingBalance:0 },
    { BillID:'B1023', AppointmentID:'A1023', PatientID:'P1007', BillDate:'2025-09-20', BillAmount:3200, MedicationCost:600, LaboratoryCost:400, RoomCharges:1200,TotalAmount:5400, PaymentStatus:'Partial',   PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:4500, OutstandingBalance:900 },
    { BillID:'B1024', AppointmentID:'A1024', PatientID:'P1006', BillDate:'2025-10-08', BillAmount:1200, MedicationCost:340, LaboratoryCost:260, RoomCharges:0,   TotalAmount:1800, PaymentStatus:'Paid',      PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:1500, OutstandingBalance:300 },
    { BillID:'B1025', AppointmentID:'A1026', PatientID:'P1015', BillDate:'2025-11-05', BillAmount:2100, MedicationCost:480, LaboratoryCost:520, RoomCharges:600, TotalAmount:3700, PaymentStatus:'Pending',   PaymentMethod:'Insurance',   InsuranceClaim:'Yes', ClaimAmount:3000, OutstandingBalance:700 },
  ];

  const LAB_RESULTS = [
    { LabResultID:'L1001', PatientID:'P1001', AppointmentID:'A1001', TestName:'HbA1c',             TestValue:'7.2%',        ReferenceRange:'<5.7% Normal',     Result:'Elevated',    TestDate:'2025-01-15', Status:'Completed', OrderedBy:'D101', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1002', PatientID:'P1001', AppointmentID:'A1001', TestName:'Lipid Panel',        TestValue:'LDL 145 mg/dL',ReferenceRange:'<100 Optimal',    Result:'Borderline',  TestDate:'2025-01-15', Status:'Completed', OrderedBy:'D101', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1003', PatientID:'P1002', AppointmentID:'A1002', TestName:'MRI Brain',          TestValue:'Normal',      ReferenceRange:'No abnormality',    Result:'Normal',      TestDate:'2025-02-12', Status:'Completed', OrderedBy:'D102', ReportedBy:'Radiology' },
    { LabResultID:'L1004', PatientID:'P1003', AppointmentID:'A1003', TestName:'X-Ray Knee',         TestValue:'Grade II OA', ReferenceRange:'No degeneration',  Result:'Abnormal',    TestDate:'2025-02-20', Status:'Completed', OrderedBy:'D103', ReportedBy:'Radiology' },
    { LabResultID:'L1005', PatientID:'P1004', AppointmentID:'A1004', TestName:'Complete Blood Count',TestValue:'Normal',     ReferenceRange:'WBC 4-11 K/uL',    Result:'Normal',      TestDate:'2025-03-05', Status:'Completed', OrderedBy:'D104', ReportedBy:'Lab Dept B' },
    { LabResultID:'L1006', PatientID:'P1006', AppointmentID:'A1006', TestName:'HbA1c',             TestValue:'7.8%',        ReferenceRange:'<5.7% Normal',     Result:'Elevated',    TestDate:'2025-03-20', Status:'Completed', OrderedBy:'D106', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1007', PatientID:'P1006', AppointmentID:'A1006', TestName:'Cholesterol Total',  TestValue:'248 mg/dL',   ReferenceRange:'<200 Desirable',   Result:'High',        TestDate:'2025-03-20', Status:'Completed', OrderedBy:'D106', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1008', PatientID:'P1007', AppointmentID:'A1007', TestName:'ECG',                TestValue:'ST changes',  ReferenceRange:'Normal sinus',     Result:'Abnormal',    TestDate:'2025-04-02', Status:'Completed', OrderedBy:'D101', ReportedBy:'Cardiology Lab' },
    { LabResultID:'L1009', PatientID:'P1007', AppointmentID:'A1007', TestName:'Troponin I',         TestValue:'0.04 ng/mL',  ReferenceRange:'<0.03 ng/mL',     Result:'Elevated',    TestDate:'2025-04-02', Status:'Completed', OrderedBy:'D101', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1010', PatientID:'P1009', AppointmentID:'A1009', TestName:'RF Factor',          TestValue:'68 IU/mL',    ReferenceRange:'<20 IU/mL',       Result:'High',        TestDate:'2025-04-18', Status:'Completed', OrderedBy:'D103', ReportedBy:'Lab Dept B' },
    { LabResultID:'L1011', PatientID:'P1010', AppointmentID:'A1010', TestName:'Hemoglobin',         TestValue:'10.2 g/dL',   ReferenceRange:'12-16 g/dL (F)',  Result:'Low',         TestDate:'2025-05-05', Status:'Completed', OrderedBy:'D106', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1012', PatientID:'P1010', AppointmentID:'A1010', TestName:'FSH / LH',           TestValue:'Abnormal ratio','ReferenceRange':'Cycle dependent',Result:'Abnormal',  TestDate:'2025-05-05', Status:'Completed', OrderedBy:'D106', ReportedBy:'Endocrine Lab' },
    { LabResultID:'L1013', PatientID:'P1012', AppointmentID:'A1012', TestName:'TSH',                TestValue:'6.8 mIU/L',   ReferenceRange:'0.4-4.0 mIU/L',   Result:'Elevated',    TestDate:'2025-05-22', Status:'Completed', OrderedBy:'D106', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1014', PatientID:'P1014', AppointmentID:'A1014', TestName:'H. Pylori Test',     TestValue:'Negative',    ReferenceRange:'Negative',         Result:'Normal',      TestDate:'2025-06-10', Status:'Completed', OrderedBy:'D109', ReportedBy:'GI Lab' },
    { LabResultID:'L1015', PatientID:'P1014', AppointmentID:'A1014', TestName:'Esophageal pH',      TestValue:'pH 3.8',      ReferenceRange:'pH >4.0',          Result:'Abnormal',    TestDate:'2025-06-10', Status:'Completed', OrderedBy:'D109', ReportedBy:'GI Lab' },
    { LabResultID:'L1016', PatientID:'P1015', AppointmentID:'A1015', TestName:'DaT Scan',           TestValue:'Reduced uptake','ReferenceRange':'Normal uptake', Result:'Abnormal',    TestDate:'2025-06-18', Status:'Completed', OrderedBy:'D102', ReportedBy:'Nuclear Med' },
    { LabResultID:'L1017', PatientID:'P1019', AppointmentID:'A1019', TestName:'Fasting Blood Sugar', TestValue:'148 mg/dL',  ReferenceRange:'70-99 mg/dL',     Result:'High',        TestDate:'2025-07-22', Status:'Completed', OrderedBy:'D106', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1018', PatientID:'P1019', AppointmentID:'A1019', TestName:'HbA1c',             TestValue:'8.4%',        ReferenceRange:'<5.7% Normal',     Result:'High',        TestDate:'2025-07-22', Status:'Completed', OrderedBy:'D106', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1019', PatientID:'P1020', AppointmentID:'A1020', TestName:'ANA Panel',          TestValue:'1:320 titer', ReferenceRange:'<1:40 Negative',   Result:'Positive',    TestDate:'2025-08-01', Status:'Completed', OrderedBy:'D108', ReportedBy:'Immunology Lab' },
    { LabResultID:'L1020', PatientID:'P1020', AppointmentID:'A1020', TestName:'Anti-dsDNA',         TestValue:'145 IU/mL',   ReferenceRange:'<30 IU/mL',       Result:'High',        TestDate:'2025-08-01', Status:'Completed', OrderedBy:'D108', ReportedBy:'Immunology Lab' },
    { LabResultID:'L1021', PatientID:'P1001', AppointmentID:'A1021', TestName:'Blood Pressure',     TestValue:'128/82 mmHg', ReferenceRange:'<130/80 Normal',   Result:'Borderline',  TestDate:'2025-08-14', Status:'Completed', OrderedBy:'D101', ReportedBy:'Cardiology Lab' },
    { LabResultID:'L1022', PatientID:'P1007', AppointmentID:'A1023', TestName:'Post-Op Troponin',   TestValue:'0.01 ng/mL',  ReferenceRange:'<0.03 ng/mL',     Result:'Normal',      TestDate:'2025-09-20', Status:'Completed', OrderedBy:'D101', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1023', PatientID:'P1006', AppointmentID:'A1024', TestName:'HbA1c Recheck',      TestValue:'7.2%',        ReferenceRange:'<5.7% Normal',     Result:'Elevated',    TestDate:'2025-10-08', Status:'Completed', OrderedBy:'D106', ReportedBy:'Lab Dept A' },
    { LabResultID:'L1024', PatientID:'P1015', AppointmentID:'A1026', TestName:'Stress ECG',         TestValue:'Mild ischemia','ReferenceRange':'No ischemia',    Result:'Abnormal',    TestDate:'2025-11-05', Status:'Completed', OrderedBy:'D101', ReportedBy:'Cardiology Lab' },
    { LabResultID:'L1025', PatientID:'P1020', AppointmentID:'A1029', TestName:'Complement C3/C4',   TestValue:'C3 62 mg/dL', ReferenceRange:'90-180 mg/dL',    Result:'Low',         TestDate:'2025-12-10', Status:'Completed', OrderedBy:'D108', ReportedBy:'Immunology Lab' },
  ];

  createAndInsert(db, 'PATIENT',    PATIENTS);
  createAndInsert(db, 'DOCTOR',     DOCTORS);
  createAndInsert(db, 'APPOINTMENT',APPOINTMENTS);
  createAndInsert(db, 'BILL',       BILLS);
  createAndInsert(db, 'LAB_RESULT', LAB_RESULTS);

  // ════════════════════════════════════════════════════
  //  FINANCE
  // ════════════════════════════════════════════════════

  const CUSTOMERS = [
    { CustomerID:'C001', CustomerName:'John Smith',     Email:'john.smith@email.com',  Phone:'212-555-0101', City:'New York',     AccountType:'Savings',     CreditScore:742, JoinDate:'2022-03-15', AnnualIncome:85000,  RiskProfile:'Low' },
    { CustomerID:'C002', CustomerName:'Emily Davis',    Email:'emily.d@email.com',     Phone:'312-555-0102', City:'Chicago',      AccountType:'Checking',    CreditScore:698, JoinDate:'2021-07-22', AnnualIncome:62000,  RiskProfile:'Medium' },
    { CustomerID:'C003', CustomerName:'David Lee',      Email:'d.lee@email.com',       Phone:'214-555-0103', City:'Dallas',       AccountType:'Credit Card', CreditScore:780, JoinDate:'2020-11-08', AnnualIncome:110000, RiskProfile:'Low' },
    { CustomerID:'C004', CustomerName:'Sarah Brown',    Email:'s.brown@email.com',     Phone:'415-555-0104', City:'San Francisco',AccountType:'Savings',     CreditScore:655, JoinDate:'2023-01-30', AnnualIncome:54000,  RiskProfile:'Medium' },
    { CustomerID:'C005', CustomerName:'Michael Scott',  Email:'m.scott@email.com',     Phone:'212-555-0105', City:'New York',     AccountType:'Checking',    CreditScore:810, JoinDate:'2019-06-14', AnnualIncome:145000, RiskProfile:'Low' },
    { CustomerID:'C006', CustomerName:'Sophia Wilson',  Email:'s.wilson@email.com',    Phone:'312-555-0106', City:'Chicago',      AccountType:'Credit Card', CreditScore:720, JoinDate:'2022-09-20', AnnualIncome:78000,  RiskProfile:'Low' },
    { CustomerID:'C007', CustomerName:'James Hall',     Email:'j.hall@email.com',      Phone:'214-555-0107', City:'Dallas',       AccountType:'Savings',     CreditScore:634, JoinDate:'2021-04-05', AnnualIncome:48000,  RiskProfile:'High' },
    { CustomerID:'C008', CustomerName:'Olivia King',    Email:'o.king@email.com',      Phone:'415-555-0108', City:'San Francisco',AccountType:'Checking',    CreditScore:768, JoinDate:'2020-08-17', AnnualIncome:95000,  RiskProfile:'Low' },
    { CustomerID:'C009', CustomerName:'Daniel Clark',   Email:'d.clark@email.com',     Phone:'212-555-0109', City:'New York',     AccountType:'Credit Card', CreditScore:702, JoinDate:'2023-03-11', AnnualIncome:67000,  RiskProfile:'Medium' },
    { CustomerID:'C010', CustomerName:'Emma Young',     Email:'e.young@email.com',     Phone:'312-555-0110', City:'Chicago',      AccountType:'Savings',     CreditScore:750, JoinDate:'2021-12-28', AnnualIncome:88000,  RiskProfile:'Low' },
  ];

  const TRANSACTIONS = [
    { TransactionID:'T1001', CustomerID:'C001', CustomerName:'John Smith',    Date:'2025-01-05', Category:'Food',          Amount:54.2,  PaymentMethod:'Credit Card', Merchant:'Whole Foods',  Status:'SUCCESS', Currency:'USD', Branch:'New York',      AccountType:'Savings',     TransactionType:'Debit',  Description:'Grocery shopping' },
    { TransactionID:'T1002', CustomerID:'C002', CustomerName:'Emily Davis',   Date:'2025-01-08', Category:'Fuel',          Amount:82.5,  PaymentMethod:'UPI',         Merchant:'Shell',        Status:'SUCCESS', Currency:'USD', Branch:'Chicago',       AccountType:'Checking',    TransactionType:'Debit',  Description:'Gas station' },
    { TransactionID:'T1003', CustomerID:'C003', CustomerName:'David Lee',     Date:'2025-01-10', Category:'Shopping',      Amount:320.0, PaymentMethod:'Debit Card',  Merchant:'Best Buy',     Status:'SUCCESS', Currency:'USD', Branch:'Dallas',        AccountType:'Credit Card', TransactionType:'Debit',  Description:'Electronics' },
    { TransactionID:'T1004', CustomerID:'C004', CustomerName:'Sarah Brown',   Date:'2025-01-12', Category:'Medical',       Amount:185.0, PaymentMethod:'Credit Card', Merchant:'CVS Pharmacy', Status:'SUCCESS', Currency:'USD', Branch:'San Francisco', AccountType:'Savings',     TransactionType:'Debit',  Description:'Prescription refill' },
    { TransactionID:'T1005', CustomerID:'C005', CustomerName:'Michael Scott', Date:'2025-01-15', Category:'Travel',        Amount:1240.0,PaymentMethod:'Net Banking',  Merchant:'Delta Air',    Status:'SUCCESS', Currency:'USD', Branch:'New York',      AccountType:'Checking',    TransactionType:'Debit',  Description:'Flight booking' },
    { TransactionID:'T1006', CustomerID:'C006', CustomerName:'Sophia Wilson', Date:'2025-01-18', Category:'Food',          Amount:63.5,  PaymentMethod:'UPI',         Merchant:'Uber Eats',    Status:'SUCCESS', Currency:'USD', Branch:'Chicago',       AccountType:'Credit Card', TransactionType:'Debit',  Description:'Food delivery' },
    { TransactionID:'T1007', CustomerID:'C007', CustomerName:'James Hall',    Date:'2025-01-20', Category:'Entertainment', Amount:145.0, PaymentMethod:'Credit Card', Merchant:'Netflix',      Status:'SUCCESS', Currency:'USD', Branch:'Dallas',        AccountType:'Savings',     TransactionType:'Debit',  Description:'Streaming + concert' },
    { TransactionID:'T1008', CustomerID:'C008', CustomerName:'Olivia King',   Date:'2025-01-22', Category:'Fuel',          Amount:95.0,  PaymentMethod:'Debit Card',  Merchant:'Chevron',      Status:'SUCCESS', Currency:'USD', Branch:'San Francisco', AccountType:'Checking',    TransactionType:'Debit',  Description:'Gas' },
    { TransactionID:'T1009', CustomerID:'C009', CustomerName:'Daniel Clark',  Date:'2025-01-25', Category:'Shopping',      Amount:410.0, PaymentMethod:'UPI',         Merchant:'Nordstrom',    Status:'SUCCESS', Currency:'USD', Branch:'New York',      AccountType:'Credit Card', TransactionType:'Debit',  Description:'Clothing' },
    { TransactionID:'T1010', CustomerID:'C010', CustomerName:'Emma Young',    Date:'2025-01-28', Category:'Travel',        Amount:860.0, PaymentMethod:'Credit Card', Merchant:'Marriott',     Status:'SUCCESS', Currency:'USD', Branch:'Chicago',       AccountType:'Savings',     TransactionType:'Debit',  Description:'Hotel booking' },
    { TransactionID:'T1011', CustomerID:'C001', CustomerName:'John Smith',    Date:'2025-02-03', Category:'Utilities',     Amount:128.0, PaymentMethod:'Net Banking',  Merchant:'Con Edison',   Status:'SUCCESS', Currency:'USD', Branch:'New York',      AccountType:'Savings',     TransactionType:'Debit',  Description:'Electricity bill' },
    { TransactionID:'T1012', CustomerID:'C002', CustomerName:'Emily Davis',   Date:'2025-02-06', Category:'Medical',       Amount:310.0, PaymentMethod:'Credit Card', Merchant:'Walgreens',    Status:'SUCCESS', Currency:'USD', Branch:'Chicago',       AccountType:'Checking',    TransactionType:'Debit',  Description:'Lab tests' },
    { TransactionID:'T1013', CustomerID:'C003', CustomerName:'David Lee',     Date:'2025-02-09', Category:'Travel',        Amount:745.0, PaymentMethod:'Net Banking',  Merchant:'Airbnb',       Status:'SUCCESS', Currency:'USD', Branch:'Dallas',        AccountType:'Credit Card', TransactionType:'Debit',  Description:'Vacation rental' },
    { TransactionID:'T1014', CustomerID:'C004', CustomerName:'Sarah Brown',   Date:'2025-02-12', Category:'Food',          Amount:48.0,  PaymentMethod:'UPI',         Merchant:'Chipotle',     Status:'SUCCESS', Currency:'USD', Branch:'San Francisco', AccountType:'Savings',     TransactionType:'Debit',  Description:'Restaurant' },
    { TransactionID:'T1015', CustomerID:'C005', CustomerName:'Michael Scott', Date:'2025-02-15', Category:'Shopping',      Amount:580.0, PaymentMethod:'Debit Card',  Merchant:'Apple Store',  Status:'SUCCESS', Currency:'USD', Branch:'New York',      AccountType:'Checking',    TransactionType:'Debit',  Description:'Accessories' },
    { TransactionID:'T1016', CustomerID:'C006', CustomerName:'Sophia Wilson', Date:'2025-02-18', Category:'Fuel',          Amount:88.0,  PaymentMethod:'UPI',         Merchant:'BP',           Status:'SUCCESS', Currency:'USD', Branch:'Chicago',       AccountType:'Credit Card', TransactionType:'Debit',  Description:'Gas' },
    { TransactionID:'T1017', CustomerID:'C007', CustomerName:'James Hall',    Date:'2025-02-20', Category:'Food',          Amount:72.0,  PaymentMethod:'Credit Card', Merchant:'DoorDash',     Status:'FAILED',  Currency:'USD', Branch:'Dallas',        AccountType:'Savings',     TransactionType:'Debit',  Description:'Card declined' },
    { TransactionID:'T1018', CustomerID:'C008', CustomerName:'Olivia King',   Date:'2025-02-22', Category:'Medical',       Amount:540.0, PaymentMethod:'Debit Card',  Merchant:'Kaiser',       Status:'SUCCESS', Currency:'USD', Branch:'San Francisco', AccountType:'Checking',    TransactionType:'Debit',  Description:'Specialist visit' },
    { TransactionID:'T1019', CustomerID:'C009', CustomerName:'Daniel Clark',  Date:'2025-02-25', Category:'Entertainment', Amount:220.0, PaymentMethod:'UPI',         Merchant:'Ticketmaster', Status:'SUCCESS', Currency:'USD', Branch:'New York',      AccountType:'Credit Card', TransactionType:'Debit',  Description:'Sports event' },
    { TransactionID:'T1020', CustomerID:'C010', CustomerName:'Emma Young',    Date:'2025-02-28', Category:'Travel',        Amount:950.0, PaymentMethod:'Credit Card', Merchant:'United Air',   Status:'SUCCESS', Currency:'USD', Branch:'Chicago',       AccountType:'Savings',     TransactionType:'Debit',  Description:'Business trip' },
    { TransactionID:'T1021', CustomerID:'C001', CustomerName:'John Smith',    Date:'2025-03-05', Category:'Shopping',      Amount:215.0, PaymentMethod:'Credit Card', Merchant:'Amazon',       Status:'SUCCESS', Currency:'USD', Branch:'New York',      AccountType:'Savings',     TransactionType:'Debit',  Description:'Home goods' },
    { TransactionID:'T1022', CustomerID:'C003', CustomerName:'David Lee',     Date:'2025-03-10', Category:'Food',          Amount:95.0,  PaymentMethod:'UPI',         Merchant:'Shake Shack',  Status:'SUCCESS', Currency:'USD', Branch:'Dallas',        AccountType:'Credit Card', TransactionType:'Debit',  Description:'Dining out' },
    { TransactionID:'T1023', CustomerID:'C005', CustomerName:'Michael Scott', Date:'2025-03-14', Category:'Utilities',     Amount:165.0, PaymentMethod:'Net Banking',  Merchant:'Verizon',      Status:'SUCCESS', Currency:'USD', Branch:'New York',      AccountType:'Checking',    TransactionType:'Debit',  Description:'Phone bill' },
    { TransactionID:'T1024', CustomerID:'C007', CustomerName:'James Hall',    Date:'2025-03-18', Category:'Medical',       Amount:90.0,  PaymentMethod:'Cash',        Merchant:'Clinic',       Status:'SUCCESS', Currency:'USD', Branch:'Dallas',        AccountType:'Savings',     TransactionType:'Debit',  Description:'GP visit' },
    { TransactionID:'T1025', CustomerID:'C009', CustomerName:'Daniel Clark',  Date:'2025-03-22', Category:'Shopping',      Amount:330.0, PaymentMethod:'Credit Card', Merchant:'Macy\'s',      Status:'SUCCESS', Currency:'USD', Branch:'New York',      AccountType:'Credit Card', TransactionType:'Debit',  Description:'Clothing sale' },
    { TransactionID:'T1026', CustomerID:'C002', CustomerName:'Emily Davis',   Date:'2025-04-02', Category:'Travel',        Amount:620.0, PaymentMethod:'Net Banking',  Merchant:'Southwest',    Status:'SUCCESS', Currency:'USD', Branch:'Chicago',       AccountType:'Checking',    TransactionType:'Debit',  Description:'Flight' },
    { TransactionID:'T1027', CustomerID:'C004', CustomerName:'Sarah Brown',   Date:'2025-04-08', Category:'Entertainment', Amount:185.0, PaymentMethod:'Credit Card', Merchant:'Broadway',     Status:'SUCCESS', Currency:'USD', Branch:'San Francisco', AccountType:'Savings',     TransactionType:'Debit',  Description:'Theater tickets' },
    { TransactionID:'T1028', CustomerID:'C006', CustomerName:'Sophia Wilson', Date:'2025-04-14', Category:'Food',          Amount:110.0, PaymentMethod:'UPI',         Merchant:'Olive Garden', Status:'SUCCESS', Currency:'USD', Branch:'Chicago',       AccountType:'Credit Card', TransactionType:'Debit',  Description:'Dinner' },
    { TransactionID:'T1029', CustomerID:'C008', CustomerName:'Olivia King',   Date:'2025-04-20', Category:'Shopping',      Amount:490.0, PaymentMethod:'Debit Card',  Merchant:'REI',          Status:'PENDING', Currency:'USD', Branch:'San Francisco', AccountType:'Checking',    TransactionType:'Debit',  Description:'Outdoor gear' },
    { TransactionID:'T1030', CustomerID:'C010', CustomerName:'Emma Young',    Date:'2025-04-25', Category:'Utilities',     Amount:142.0, PaymentMethod:'Net Banking',  Merchant:'ComEd',        Status:'SUCCESS', Currency:'USD', Branch:'Chicago',       AccountType:'Savings',     TransactionType:'Debit',  Description:'Electric bill' },
  ];

  createAndInsert(db, 'CUSTOMER',    CUSTOMERS);
  createAndInsert(db, 'TRANSACTION', TRANSACTIONS);

  // ════════════════════════════════════════════════════
  //  INSURANCE
  // ════════════════════════════════════════════════════

  const INSURANCE_CLAIMS = [
    { ClaimID:'IC001', CustomerName:'John Smith',     PolicyNo:'BC-10011', PolicyType:'Health',    ClaimDate:'2025-01-20', ClaimAmount:1400, ApprovedAmount:1200, Status:'Approved',  Reason:'Hospitalization',      ProcessedDate:'2025-02-05' },
    { ClaimID:'IC002', CustomerName:'Michael Brown',  PolicyNo:'CG-30033', PolicyType:'Health',    ClaimDate:'2025-02-25', ClaimAmount:1600, ApprovedAmount:1400, Status:'Approved',  Reason:'Orthopedic procedure', ProcessedDate:'2025-03-10' },
    { ClaimID:'IC003', CustomerName:'Olivia Martinez',PolicyNo:'HU-60066', PolicyType:'Health',    ClaimDate:'2025-03-28', ClaimAmount:2050, ApprovedAmount:1800, Status:'Approved',  Reason:'Diabetes management',  ProcessedDate:'2025-04-12' },
    { ClaimID:'IC004', CustomerName:'James Anderson', PolicyNo:'MC-70077', PolicyType:'Health',    ClaimDate:'2025-04-10', ClaimAmount:4050, ApprovedAmount:3200, Status:'Partial',   Reason:'Cardiac procedure',    ProcessedDate:'2025-04-30' },
    { ClaimID:'IC005', CustomerName:'Liam Jackson',   PolicyNo:'CG-90099', PolicyType:'Health',    ClaimDate:'2025-04-25', ClaimAmount:2300, ApprovedAmount:0,    Status:'Pending',   Reason:'Rheumatology',         ProcessedDate:null },
    { ClaimID:'IC006', CustomerName:'Mia Harris',     PolicyNo:'UH-10100', PolicyType:'Health',    ClaimDate:'2025-05-12', ClaimAmount:1320, ApprovedAmount:1100, Status:'Approved',  Reason:'Hormone therapy',      ProcessedDate:'2025-05-28' },
    { ClaimID:'IC007', CustomerName:'Charlotte Lewis',PolicyNo:'HU-12012', PolicyType:'Health',    ClaimDate:'2025-05-30', ClaimAmount:1520, ApprovedAmount:1300, Status:'Approved',  Reason:'Thyroid treatment',    ProcessedDate:'2025-06-14' },
    { ClaimID:'IC008', CustomerName:'William Robinson',PolicyNo:'CG-13013',PolicyType:'Health',    ClaimDate:'2025-06-10', ClaimAmount:1070, ApprovedAmount:0,    Status:'Pending',   Reason:'Back pain therapy',    ProcessedDate:null },
    { ClaimID:'IC009', CustomerName:'Benjamin Hall',  PolicyNo:'MC-15015', PolicyType:'Health',    ClaimDate:'2025-06-25', ClaimAmount:3100, ApprovedAmount:2500, Status:'Partial',   Reason:'Neurology',            ProcessedDate:'2025-07-10' },
    { ClaimID:'IC010', CustomerName:'Lucas Allen',    PolicyNo:'UH-17017', PolicyType:'Health',    ClaimDate:'2025-07-18', ClaimAmount:1500, ApprovedAmount:0,    Status:'Under Review',Reason:'Pulmonology',        ProcessedDate:null },
    { ClaimID:'IC011', CustomerName:'Henry Scott',    PolicyNo:'HU-19019', PolicyType:'Health',    ClaimDate:'2025-07-30', ClaimAmount:2470, ApprovedAmount:2000, Status:'Approved',  Reason:'Obesity treatment',    ProcessedDate:'2025-08-15' },
    { ClaimID:'IC012', CustomerName:'Scarlett Green', PolicyNo:'BC-20020', PolicyType:'Health',    ClaimDate:'2025-08-10', ClaimAmount:4400, ApprovedAmount:3500, Status:'Partial',   Reason:'Autoimmune treatment',  ProcessedDate:'2025-08-30' },
    { ClaimID:'IC013', CustomerName:'John Smith',     PolicyNo:'BC-10011', PolicyType:'Health',    ClaimDate:'2025-08-20', ClaimAmount:1430, ApprovedAmount:1100, Status:'Approved',  Reason:'Cardiology follow-up', ProcessedDate:'2025-09-05' },
    { ClaimID:'IC014', CustomerName:'James Anderson', PolicyNo:'MC-70077', PolicyType:'Health',    ClaimDate:'2025-09-28', ClaimAmount:5400, ApprovedAmount:4500, Status:'Approved',  Reason:'Post-stent recovery',  ProcessedDate:'2025-10-15' },
    { ClaimID:'IC015', CustomerName:'Olivia Martinez',PolicyNo:'HU-60066', PolicyType:'Health',    ClaimDate:'2025-10-15', ClaimAmount:1800, ApprovedAmount:1500, Status:'Approved',  Reason:'Diabetes recheck',     ProcessedDate:'2025-10-30' },
    { ClaimID:'IC016', CustomerName:'Benjamin Hall',  PolicyNo:'MC-15015', PolicyType:'Health',    ClaimDate:'2025-11-12', ClaimAmount:3700, ApprovedAmount:0,    Status:'Pending',   Reason:'Cardiac stress test',  ProcessedDate:null },
    { ClaimID:'IC017', CustomerName:'Scarlett Green', PolicyNo:'BC-20020', PolicyType:'Health',    ClaimDate:'2025-12-18', ClaimAmount:4400, ApprovedAmount:3500, Status:'Approved',  Reason:'Lupus flare',          ProcessedDate:'2026-01-05' },
    { ClaimID:'IC018', CustomerName:'Emily Davis',    PolicyNo:'AE-20022', PolicyType:'Dental',    ClaimDate:'2025-03-15', ClaimAmount:450,  ApprovedAmount:360,  Status:'Approved',  Reason:'Dental implant',       ProcessedDate:'2025-04-01' },
    { ClaimID:'IC019', CustomerName:'Sophia Wilson',  PolicyNo:'UH-40044', PolicyType:'Vision',    ClaimDate:'2025-06-05', ClaimAmount:280,  ApprovedAmount:250,  Status:'Approved',  Reason:'Glasses prescription', ProcessedDate:'2025-06-20' },
    { ClaimID:'IC020', CustomerName:'Harper King',    PolicyNo:'CG-18018', PolicyType:'Dental',    ClaimDate:'2025-09-10', ClaimAmount:380,  ApprovedAmount:0,    Status:'Rejected',  Reason:'Pre-existing condition',ProcessedDate:'2025-09-25' },
  ];

  createAndInsert(db, 'INSURANCE_CLAIMS', INSURANCE_CLAIMS);

  db.close();
  console.log('\n✅  Database ready:', DB_PATH);
  console.log('   PATIENT(20) DOCTOR(10) APPOINTMENT(30) BILL(25) LAB_RESULT(25)');
  console.log('   CUSTOMER(10) TRANSACTION(30) INSURANCE_CLAIMS(20)\n');
}

if (require.main === module) { setup(); }
module.exports = { setup, DB_PATH };
