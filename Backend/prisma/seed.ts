import { PrismaClient } from "@prisma/client";
import { faker } from "@faker-js/faker";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("Cleaning database...");

  await prisma.notification.deleteMany();
  await prisma.bug.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("password123", 10);

  // -----------------------------
  // USERS
  // -----------------------------
  console.log("Creating users...");
  const users = [];
  for (let i = 0; i < 1000; i++) {
    users.push({
      id: randomUUID(),
      fullName: faker.person.fullName(),
      email: `user${i}@bugflow.dev`,
      password,
      isVerified: true,
    });
  }

  await prisma.user.createMany({
    data: users,
  });

  console.log(`${users.length} users created.`);

  // -----------------------------
  // PROJECTS
  // -----------------------------
  console.log("Creating projects...");
  const projects = [];
  const projectNames = new Set<string>();
  const projectCodes = new Set<string>();

  for (let i = 0; i < 100; i++) {
    const lead = users[Math.floor(Math.random() * users.length)];
    const teamEmails = faker.helpers.arrayElements(
      users.map((u) => u.email),
      faker.number.int({ min: 5, max: 20 })
    );

    // Generate unique project name
    let name = faker.company.name();
    let nameAttempts = 0;
    while (projectNames.has(name) && nameAttempts < 100) {
      name = `${faker.company.name()} ${faker.string.alphanumeric(3).toUpperCase()}`;
      nameAttempts++;
    }
    projectNames.add(name);

    // Generate unique project code (4 chars)
    let projectCode = faker.string.alphanumeric(4).toUpperCase();
    let codeAttempts = 0;
    while ((projectCodes.has(projectCode) || /^\d+$/.test(projectCode)) && codeAttempts < 100) {
      projectCode = faker.string.alphanumeric(4).toUpperCase();
      codeAttempts++;
    }
    projectCodes.add(projectCode);

    projects.push({
      id: randomUUID(),
      name,
      projectCode,
      lead: lead.email,
      team: teamEmails,
      status: faker.helpers.arrayElement(["Active", "Completed", "On Hold"]),
      description: faker.company.catchPhrase(),
    });
  }

  await prisma.project.createMany({
    data: projects,
  });

  console.log(`${projects.length} projects created.`);

  // -----------------------------
  // BUGS
  // -----------------------------
  console.log("Creating bugs...");
  const bugs = [];
  const priorities = ["Low", "Medium", "High", "Critical"];
  const statuses = ["Open", "In Progress", "Resolved", "Closed"];

  for (const project of projects) {
    const bugCount = faker.number.int({ min: 50, max: 120 });
    for (let i = 0; i < bugCount; i++) {
      const creator = users[Math.floor(Math.random() * users.length)];
      bugs.push({
        id: randomUUID(),
        bugId: `${project.projectCode}-${1000 + i}`,
        projectId: project.id,
        title: faker.hacker.phrase(),
        description: faker.lorem.paragraphs(2),
        priority: faker.helpers.arrayElement(priorities),
        status: faker.helpers.arrayElement(statuses),
        activity: [
          {
            action: "Bug Created",
            from: "",
            to: "Open",
            userName: creator.fullName,
            timestamp: new Date().toISOString(),
          },
        ] as any, // json type
      });
    }
  }

  // Use createMany in chunks to avoid database limits if memory/query size is too large
  const chunkSize = 1000;
  for (let i = 0; i < bugs.length; i += chunkSize) {
    const chunk = bugs.slice(i, i + chunkSize);
    await prisma.bug.createMany({
      data: chunk,
    });
  }

  console.log(`${bugs.length} bugs created.`);

  // -----------------------------
  // NOTIFICATIONS
  // -----------------------------
  console.log("Creating notifications...");
  const notifications = [];
  for (let i = 0; i < 5000; i++) {
    const sender = users[Math.floor(Math.random() * users.length)];
    const recipient = users[Math.floor(Math.random() * users.length)];
    const bug = bugs[Math.floor(Math.random() * bugs.length)];

    notifications.push({
      id: randomUUID(),
      recipientId: recipient.id,
      senderId: sender.id,
      type: "BUG_ASSIGNED",
      title: "Bug Assigned",
      content: `${sender.fullName} assigned a bug to you.`,
      relatedEntityId: bug.id,
      onModel: "Bug",
      isRead: Math.random() > 0.5,
    });
  }

  for (let i = 0; i < notifications.length; i += chunkSize) {
    const chunk = notifications.slice(i, i + chunkSize);
    await prisma.notification.createMany({
      data: chunk,
    });
  }

  console.log("Database seeded successfully!");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });