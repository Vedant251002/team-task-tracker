import bcrypt from 'bcrypt';
import { sequelize } from '../../config/database';
import { Organization, User, Task } from './models';
import { Role, Priority, TaskStatus } from '../../domain/enums';

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (d: number) => new Date(Date.now() + d * DAY);

const seed = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Safe to run on every start (docker-compose does): skip if demo data exists
    const existing = await User.findOne({ where: { email: 'admin@example.com' } });
    if (existing) {
      console.log('ℹ️  Demo data already present, skipping seed');
      await sequelize.close();
      process.exit(0);
    }

    const org = await Organization.create({ name: 'Northwind Studio' });
    console.log('✅ Created organization:', org.name);

    const mkUser = async (email: string, password: string, name: string, role: Role) =>
      User.create({ email, password: await bcrypt.hash(password, 10), name, role, organizationId: org.id });

    const admin = await mkUser('admin@example.com', 'Admin123!', 'Anika Desai', Role.ADMIN);
    const manager = await mkUser('manager@example.com', 'Manager123!', 'Rohan Iyer', Role.MANAGER);
    const member = await mkUser('member@example.com', 'Member123!', 'Meera Joshi', Role.MEMBER);
    const dev = await mkUser('kabir@example.com', 'Member123!', 'Kabir Malhotra', Role.MEMBER);
    const designer = await mkUser('sara@example.com', 'Member123!', 'Sara Khan', Role.MEMBER);
    console.log('✅ Created users: Admin, Manager, 3 Members');

    type Plan = {
      title: string;
      description: string;
      priority: Priority;
      status: TaskStatus;
      assignee: typeof admin;
      creator: typeof admin;
      createdDaysAgo: number;
      due?: number; // days from now (negative = overdue)
      doneDaysAgo?: number;
    };

    const plans: Plan[] = [
      { title: 'Launch new client website', description: 'Final checks and go-live for the Patel Furnishings website', priority: Priority.HIGH, status: TaskStatus.IN_REVIEW, assignee: dev, creator: manager, createdDaysAgo: 9, due: 2 },
      { title: 'Design homepage banner for Diwali sale', description: 'Three banner options in brand colours', priority: Priority.MEDIUM, status: TaskStatus.DONE, assignee: designer, creator: manager, createdDaysAgo: 12, doneDaysAgo: 8 },
      { title: 'Fix checkout error on mobile', description: 'Customers on older Android phones cannot finish payment', priority: Priority.HIGH, status: TaskStatus.IN_PROGRESS, assignee: dev, creator: manager, createdDaysAgo: 3, due: -1 },
      { title: 'Prepare monthly report for client', description: 'Traffic, leads and sales for November', priority: Priority.MEDIUM, status: TaskStatus.TODO, assignee: member, creator: manager, createdDaysAgo: 2, due: 3 },
      { title: 'Set up automatic backups', description: 'Daily database backups with 30-day retention', priority: Priority.HIGH, status: TaskStatus.DONE, assignee: admin, creator: admin, createdDaysAgo: 20, doneDaysAgo: 15 },
      { title: 'Write product descriptions', description: '40 product descriptions for the furniture catalogue', priority: Priority.LOW, status: TaskStatus.IN_PROGRESS, assignee: member, creator: manager, createdDaysAgo: 6, due: 6 },
      { title: 'Waiting on logo files from client', description: 'Cannot finish the brand guide without vector logo files', priority: Priority.MEDIUM, status: TaskStatus.BLOCKED, assignee: designer, creator: manager, createdDaysAgo: 7, due: -3 },
      { title: 'Onboard new team member', description: 'Accounts, laptop setup and first-week plan for Kabir', priority: Priority.MEDIUM, status: TaskStatus.DONE, assignee: manager, creator: admin, createdDaysAgo: 25, doneDaysAgo: 22 },
      { title: 'Speed up product search', description: 'Search takes 4 seconds on large catalogues', priority: Priority.HIGH, status: TaskStatus.TODO, assignee: dev, creator: manager, createdDaysAgo: 1, due: 5 },
      { title: 'Update privacy policy page', description: 'Add cookie and data retention sections', priority: Priority.LOW, status: TaskStatus.DONE, assignee: member, creator: admin, createdDaysAgo: 14, doneDaysAgo: 4 },
      { title: 'Client feedback round on app screens', description: 'Collect and sort feedback on the booking app designs', priority: Priority.MEDIUM, status: TaskStatus.IN_REVIEW, assignee: designer, creator: manager, createdDaysAgo: 5, due: 1 },
      { title: 'Renew domain and SSL certificates', description: 'Three client domains expire this month', priority: Priority.HIGH, status: TaskStatus.TODO, assignee: admin, creator: admin, createdDaysAgo: 4, due: -2 },
      { title: 'Plan Q1 marketing calendar', description: 'Campaign dates, channels and budget split', priority: Priority.MEDIUM, status: TaskStatus.IN_PROGRESS, assignee: manager, creator: admin, createdDaysAgo: 8, due: 10 },
      { title: 'Email newsletter template', description: 'Reusable template matching the new brand guide', priority: Priority.LOW, status: TaskStatus.DONE, assignee: designer, creator: manager, createdDaysAgo: 18, doneDaysAgo: 11 },
      { title: 'Connect WhatsApp enquiries to CRM', description: 'Send new WhatsApp leads into the sales pipeline automatically', priority: Priority.HIGH, status: TaskStatus.DONE, assignee: dev, creator: manager, createdDaysAgo: 16, doneDaysAgo: 9 },
      { title: 'Organise team review meeting', description: 'Agenda, room booking and notes template', priority: Priority.LOW, status: TaskStatus.TODO, assignee: member, creator: manager, createdDaysAgo: 1, due: 4 },
    ];

    for (const p of plans) {
      const task = await Task.create({
        title: p.title,
        description: p.description,
        priority: p.priority,
        status: p.status,
        assigneeId: p.assignee.id,
        creatorId: p.creator.id,
        organizationId: org.id,
        dueDate: p.due !== undefined ? daysFromNow(p.due) : undefined,
        completedAt: p.doneDaysAgo !== undefined ? daysFromNow(-p.doneDaysAgo) : undefined,
      });
      // Back-date creation so the analytics (completion time, overdue work) look realistic
      await sequelize.query('UPDATE tasks SET created_at = :created, updated_at = :created WHERE id = :id', {
        replacements: { created: daysFromNow(-p.createdDaysAgo), id: task.id },
      });
    }

    console.log(`✅ Created ${plans.length} sample tasks`);
    console.log('\n📋 Test Accounts:');
    console.log('Admin: admin@example.com / Admin123!');
    console.log('Manager: manager@example.com / Manager123!');
    console.log('Member: member@example.com / Member123!');

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seed();
