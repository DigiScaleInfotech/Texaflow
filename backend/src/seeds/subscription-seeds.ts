import { getRepository } from "../config/database";
import { SubscriptionPlan } from "../entities/subscription-plan.entity";
import { BillingCycle } from "../interface/subscription";

export async function seedSubscriptionPlans() {
  try {
    const subscriptionPlanRepository = getRepository(SubscriptionPlan);

    // Check if plans already exist
    const existingPlans = await subscriptionPlanRepository.count();

    if (existingPlans > 0) {
      console.log("Subscription plans already exist, skipping seed");
      return;
    }

    console.log("Seeding subscription plans...");

    // Define the subscription plans (Free Early Access defaults — customizable anytime in Admin Settings)
    const plans = [
      {
        planId: "plan-1",
        name: "Basic",
        description: "For solo weavers & single textile shops getting started",
        price: 0,
        billingCycle: BillingCycle.FREE,
        durationMonths: 12,
        features: [
          "1 GST firm & bank profile",
          "Up to 2 staff user accounts",
          "Customer & party GST directory",
          "Delivery challans (A5 print & PDF)",
          "1-click GST tax invoices (A4 PDF)",
          "Godown inventory & HSN catalog",
        ],
        isActive: true,
      },
      {
        planId: "plan-2",
        name: "Starter",
        description: "For growing traders & wholesalers streamlining daily billing",
        price: 0,
        billingCycle: BillingCycle.FREE,
        durationMonths: 12,
        features: [
          "Up to 2 GST firm profiles",
          "Up to 5 staff user accounts",
          "Sales orders & custom party rates",
          "Bulk challan-to-bill invoice merge",
          "Party khata ledger & expenses",
          "Receivable aging & payment dues",
        ],
        isActive: true,
      },
      {
        planId: "plan-3",
        name: "Pro",
        description: "Complete ERP for mills & scaling teams with staff payroll",
        price: 0,
        billingCycle: BillingCycle.FREE,
        durationMonths: 12,
        features: [
          "Up to 5 GST firm profiles",
          "Up to 15 staff accounts & roles",
          "Employee profiles & daily attendance",
          "Monthly salary & payroll tracking",
          "Custom invoice & challan columns",
          "Excel & accounting report exports",
        ],
        isActive: true,
      },
      {
        planId: "plan-4",
        name: "Premium",
        description: "Full platform access for multi-branch textile enterprises",
        price: 0,
        billingCycle: BillingCycle.FREE,
        durationMonths: 12,
        features: [
          "Unlimited GST firms & branches",
          "Unlimited staff users & roles",
          "Multi-branch & godown workflows",
          "Tailored PDF & challan layouts",
          "Dedicated Excel & Tally migration",
          "Priority WhatsApp & phone support",
        ],
        isActive: true,
      },
    ];

    // Create the plans in the database
    for (const plan of plans) {
      await subscriptionPlanRepository.save(
        subscriptionPlanRepository.create(plan)
      );
    }

    console.log("Successfully seeded subscription plans");
  } catch (error) {
    console.error("Error seeding subscription plans:", error);
  }
}
