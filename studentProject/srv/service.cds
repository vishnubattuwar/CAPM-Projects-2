using university from '../db/schema';

service StudentService {
  entity Students as projection on university.StudentDetails;
  entity InstalmentPlans as projection on university.InstalmentPlans;
  entity FeeStage as projection on university.FeeStage;

  action validateTuitionStudent(
    studentId: String,
    dob: Date,
    academicYear: String
  ) returns String;

  action chooseTuitionPlan(studentId: String, planId: String) returns String;

  action updateDirectDebit(
    studentId: String,
    accountNumber: String,
    sortCode: String
  ) returns String;
}