namespace university;

entity StudentDetails {
  key studentId     : String(10);
      firstName     : String(60);
      lastName      : String(60);
      dob           : Date;
      academicYear  : String(10);
      tuitionFee    : Decimal(10,2);
      accommodationFee : Decimal(10,2);
      cohortCode    : String(20);
      residenceCode : String(10);

      // One student can have many FeeStage entries
      stages        : Composition of many FeeStage
                        on stages.studentId = $self.studentId;
}

entity InstalmentPlans {
  key planId        : String(10);
      planType      : String(20);   // Tuition / Accommodation
      description   : String(100);
      numOfPayments : Integer;
      frequency     : String(20);   // Monthly, Quarterly, Yearly
}

entity FeeStage {
  key ID            : UUID;
      studentId     : String(10);
      planId        : String(10);
      planType      : String(20);
      createdAt     : Timestamp;
      accountNumber : String(20);
      sortCode      : String(10);

      // Reference only, because plans are independent config
      plan          : Association to InstalmentPlans
                        on plan.planId = $self.planId;
}