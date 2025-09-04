const cds = require("@sap/cds");
const fs = require("fs");
const path = require("path");

module.exports = cds.service.impl(async function () {
  this.on("READ", "Students", async () => {
    const filePath = path.join(__dirname, "mock", "bannerData.json");
    const rawData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(rawData);
  });

  // InstalmentPlans from JSON
  this.on("READ", "InstalmentPlans", async () => {
    const filePath = path.join(__dirname, "mock", "instalmentPlans.json");
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  });

  this.on("validateTuitionStudent", async (req) => {
    const { studentId, dob, academicYear } = req.data;
    const filePath = path.join(__dirname, "mock", "bannerData.json");
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

    const found = data.find(
      s => s.studentId === studentId && s.dob === dob && s.academicYear === academicYear
    );

    return found ? "VALID" : "INVALID";
  });

  // ACTION: Choose Tuition Plan
  this.on("chooseTuitionPlan", async (req) => {
    const { studentId, planId } = req.data;

    // Load plan from mock JSON
    const filePath = path.join(__dirname, "mock", "instalmentPlans.json");
    const plans = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const plan = plans.find(p => p.planId === planId);

    if (!plan) return "Plan not found";

    // Insert into FeeStage table
    const db = await cds.connect.to("db");
    await db.run(
      INSERT.into("university.FeeStage").entries({
        ID: cds.utils.uuid(),
        studentId,
        planId,
        planType: plan.planType,
        createdAt: new Date()
      })
    );

    return `Plan ${planId} selected successfully for student ${studentId}`;
  });

  // ACTION: Update Direct Debit
  this.on("updateDirectDebit", async (req) => {
    const { studentId, accountNumber, sortCode } = req.data;
    const db = await cds.connect.to("db");

    // Update latest FeeStage record for this student
    const result = await db.run(
      UPDATE("university.FeeStage")
        .set({ accountNumber, sortCode })
        .where({ studentId })
    );

    if (result === 0) {
      return `❌ No record found for student ${studentId}`;
    }

    return `✅ Direct debit details updated for student ${studentId}`;
  });
});