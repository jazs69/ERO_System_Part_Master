const { sequelize } = require("./db");
const { Part, AssemblyBOMItem } = require("../models");

const seedDatabase = async () => {
  try {
    // Sync database models
    await sequelize.sync({ force: true });
    console.log("Database synced");

    // Sample CTL parts
    const ctlParts = [
      {
        partNo: "CTL001",
        description: "Steel Beam",
        section: "Structural",
        thickness: 5.0,
        cutLengthMm: 1000,
        partType: "CTL",
        weight: 12.5,
      },
      {
        partNo: "CTL002",
        description: "Aluminum Tube",
        section: "Framing",
        thickness: 2.5,
        cutLengthMm: 500,
        partType: "CTL",
        weight: 3.2,
      },
      {
        partNo: "CTL003",
        description: "Copper Wire",
        section: "Electrical",
        thickness: 1.0,
        cutLengthMm: 2000,
        partType: "CTL",
        weight: 1.8,
      },
      {
        partNo: "CTL004",
        description: "Plastic Panel",
        section: "Casing",
        thickness: 3.0,
        cutLengthMm: 800,
        partType: "CTL",
        weight: 2.0,
      },
      {
        partNo: "CTL005",
        description: "Rubber Seal",
        section: "Sealing",
        thickness: 0.5,
        cutLengthMm: 1500,
        partType: "CTL",
        weight: 0.5,
      },

      {
        partNo: "CTL006",
        description: "Galvanized Sheet",
        section: "Sheet Metal",
        thickness: 1.2,
        cutLengthMm: 1200,
        partType: "CTL",
        weight: 4.8,
      },
      {
        partNo: "CTL007",
        description: "Brass Rod",
        section: "Machining",
        thickness: 4.0,
        cutLengthMm: 600,
        partType: "CTL",
        weight: 6.3,
      },
      {
        partNo: "CTL008",
        description: "Carbon Fiber Strip",
        section: "Reinforcement",
        thickness: 0.8,
        cutLengthMm: 900,
        partType: "CTL",
        weight: 0.9,
      },
      {
        partNo: "CTL009",
        description: "PVC Pipe",
        section: "Plumbing",
        thickness: 2.0,
        cutLengthMm: 1500,
        partType: "CTL",
        weight: 2.4,
      },
      {
        partNo: "CTL010",
        description: "Stainless Steel Sheet",
        section: "Sheet Metal",
        thickness: 1.5,
        cutLengthMm: 1000,
        partType: "CTL",
        weight: 5.1,
      },

      {
        partNo: "CTL011",
        description: "Fiberglass Panel",
        section: "Casing",
        thickness: 3.5,
        cutLengthMm: 800,
        partType: "CTL",
        weight: 2.3,
      },
      {
        partNo: "CTL012",
        description: "Titanium Rod",
        section: "Machining",
        thickness: 5.0,
        cutLengthMm: 700,
        partType: "CTL",
        weight: 8.5,
      },
      {
        partNo: "CTL013",
        description: "Mild Steel Bar",
        section: "Structural",
        thickness: 6.0,
        cutLengthMm: 1100,
        partType: "CTL",
        weight: 14.0,
      },
      {
        partNo: "CTL014",
        description: "Polycarbonate Sheet",
        section: "Casing",
        thickness: 2.0,
        cutLengthMm: 1300,
        partType: "CTL",
        weight: 3.1,
      },
      {
        partNo: "CTL015",
        description: "Hardened Steel Plate",
        section: "Machining",
        thickness: 10.0,
        cutLengthMm: 500,
        partType: "CTL",
        weight: 20.0,
      },

      {
        partNo: "CTL016",
        description: "Acrylic Panel",
        section: "Casing",
        thickness: 2.5,
        cutLengthMm: 900,
        partType: "CTL",
        weight: 2.2,
      },
      {
        partNo: "CTL017",
        description: "Lead Sheet",
        section: "Shielding",
        thickness: 5.0,
        cutLengthMm: 600,
        partType: "CTL",
        weight: 16.0,
      },
      {
        partNo: "CTL018",
        description: "Nickel Wire",
        section: "Electrical",
        thickness: 1.2,
        cutLengthMm: 2200,
        partType: "CTL",
        weight: 2.0,
      },
      {
        partNo: "CTL019",
        description: "Zinc Strip",
        section: "Coating",
        thickness: 0.7,
        cutLengthMm: 1400,
        partType: "CTL",
        weight: 1.4,
      },
      {
        partNo: "CTL020",
        description: "Glass Fiber Rod",
        section: "Reinforcement",
        thickness: 3.0,
        cutLengthMm: 1000,
        partType: "CTL",
        weight: 1.6,
      },

      {
        partNo: "CTL021",
        description: "Aluminum Angle",
        section: "Framing",
        thickness: 2.0,
        cutLengthMm: 1200,
        partType: "CTL",
        weight: 3.5,
      },
      {
        partNo: "CTL022",
        description: "Steel Tube",
        section: "Structural",
        thickness: 4.0,
        cutLengthMm: 1500,
        partType: "CTL",
        weight: 10.0,
      },
      {
        partNo: "CTL023",
        description: "Copper Sheet",
        section: "Electrical",
        thickness: 1.5,
        cutLengthMm: 900,
        partType: "CTL",
        weight: 4.2,
      },
      {
        partNo: "CTL024",
        description: "Bronze Plate",
        section: "Machining",
        thickness: 6.0,
        cutLengthMm: 800,
        partType: "CTL",
        weight: 12.8,
      },
      {
        partNo: "CTL025",
        description: "Stainless Steel Rod",
        section: "Machining",
        thickness: 3.5,
        cutLengthMm: 1100,
        partType: "CTL",
        weight: 6.7,
      },
    ];

    // Sample Assembly parts
    const assemblyParts = [
      {
        partNo: "ASM001",
        description: "Frame Assembly",
        partType: "Assembly",
        weight: 20.0,
      },
      {
        partNo: "ASM002",
        description: "Control Box",
        partType: "Assembly",
        weight: 5.0,
      },
      {
        partNo: "ASM003",
        description: "Complete Unit",
        partType: "Assembly",
        weight: 35.0,
      },
    ];

    // Create all parts
    await Part.bulkCreate([...ctlParts, ...assemblyParts]);
    console.log("Sample parts created");

    // Sample BOM relationships
    const bomItems = [
      // Frame Assembly components
      { parentPartNo: "ASM001", childPartNo: "CTL001", quantity: 4 }, // 4 Steel Beams
      { parentPartNo: "ASM001", childPartNo: "CTL002", quantity: 8 }, // 8 Aluminum Tubes

      // Control Box components
      { parentPartNo: "ASM002", childPartNo: "CTL003", quantity: 10 }, // 10 Copper Wires
      { parentPartNo: "ASM002", childPartNo: "CTL004", quantity: 2 }, // 2 Plastic Panels
      { parentPartNo: "ASM002", childPartNo: "CTL005", quantity: 4 }, // 4 Rubber Seals

      // Complete Unit components (includes assemblies)
      { parentPartNo: "ASM003", childPartNo: "ASM001", quantity: 1 }, // 1 Frame Assembly
      { parentPartNo: "ASM003", childPartNo: "ASM002", quantity: 2 }, // 2 Control Boxes
      { parentPartNo: "ASM003", childPartNo: "CTL005", quantity: 6 }, // 6 additional Rubber Seals
    ];

    await AssemblyBOMItem.bulkCreate(bomItems);
    console.log("Sample BOM relationships created");

    console.log("Database seeded successfully");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    process.exit();
  }
};

seedDatabase();
