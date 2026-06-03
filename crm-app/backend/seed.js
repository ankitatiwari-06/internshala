const mongoose = require('mongoose');
const Lead = require('./models/Lead');
require('dotenv').config({ override: true });

const MONGO_URI = (process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/crm-leads').trim();

const seedLeads = [
  {
    name: 'Alice Johnson',
    email: 'alice@techcorp.com',
    phone: '+1-555-0199',
    company: 'TechCorp Solutions',
    status: 'New',
    notes: 'Interested in our enterprise cloud offerings. Follow up next Monday.',
    createdAt: new Date('2026-01-15T10:30:00Z'),
  },
  {
    name: 'Bob Smith',
    email: 'bob@designco.io',
    phone: '+1-555-0234',
    company: 'DesignCo Agency',
    status: 'Contacted',
    notes: 'Sent introductory email with pricing details. Waiting for response.',
    createdAt: new Date('2026-01-22T14:15:00Z'),
  },
  {
    name: 'Charlie Brown',
    email: 'charlie@retailgiant.com',
    phone: '+1-555-0345',
    company: 'RetailGiant Corp',
    status: 'Qualified',
    notes: 'Budget approved. Discussing customized integration terms.',
    createdAt: new Date('2026-02-05T09:00:00Z'),
  },
  {
    name: 'Diana Prince',
    email: 'diana@justice.org',
    phone: '+1-555-0456',
    company: 'Justice & Partners',
    status: 'Converted',
    notes: 'Signed annual plan contract. Client onboarding scheduled for tomorrow.',
    createdAt: new Date('2026-02-18T16:45:00Z'),
  },
  {
    name: 'Evan Wright',
    email: 'evan@startupx.net',
    phone: '+1-555-0567',
    company: 'StartupX Incubator',
    status: 'Lost',
    notes: 'Not a good fit. Budget constraints; they prefer a free tier.',
    createdAt: new Date('2026-03-02T11:20:00Z'),
  },
  {
    name: 'Fiona Gallagher',
    email: 'fiona@southside.co',
    phone: '+1-555-0678',
    company: 'SouthSide Logistics',
    status: 'New',
    notes: 'Inquired via our website contact form regarding bulk discounts.',
    createdAt: new Date('2026-03-14T08:30:00Z'),
  },
  {
    name: 'George Cooper',
    email: 'george@cooperacademy.edu',
    phone: '+1-555-0789',
    company: 'Cooper Academy',
    status: 'Converted',
    notes: 'Signed 2-year subscription plan for educational license.',
    createdAt: new Date('2026-04-03T13:00:00Z'),
  },
  {
    name: 'Hannah Abbott',
    email: 'hannah@apothecary.com',
    phone: '+1-555-0890',
    company: 'Leaky Cauldron Ltd',
    status: 'Contacted',
    notes: 'Expressed interest in inventory features. Demo scheduled for Friday.',
    createdAt: new Date('2026-04-20T10:10:00Z'),
  },
  {
    name: 'Ian Malcolm',
    email: 'ian@jurassic.com',
    phone: '+1-555-0901',
    company: 'InGen Biotech',
    status: 'Qualified',
    notes: 'Expressed security concerns. Met with CTO, security questions resolved.',
    createdAt: new Date('2026-05-02T15:30:00Z'),
  },
  {
    name: 'Julia Roberts',
    email: 'julia@hollywood.com',
    phone: '+1-555-1012',
    company: 'Pretty Woman Productions',
    status: 'Lost',
    notes: 'Chose a local competitor offering a physical server option.',
    createdAt: new Date('2026-05-15T09:45:00Z'),
  },
  {
    name: 'Kevin Bacon',
    email: 'kevin@sixdegrees.com',
    phone: '+1-555-1123',
    company: 'Footloose Entertainment',
    status: 'New',
    notes: 'Cold call outreach. Seemed warm but needs a call back next month.',
    createdAt: new Date('2026-05-28T14:00:00Z'),
  },
  {
    name: 'Laura Croft',
    email: 'laura@croftmanor.co.uk',
    phone: '+1-555-1234',
    company: 'Croft Archeological',
    status: 'Converted',
    notes: 'Completed full payment for consulting and software package.',
    createdAt: new Date('2026-06-01T11:00:00Z'),
  },
  {
    name: 'Michael Scott',
    email: 'michael@dundermifflin.com',
    phone: '+1-555-1345',
    company: 'Dunder Mifflin Paper Co',
    status: 'Contacted',
    notes: 'Offered paper solutions. Talked about some Dundee awards. Follow up.',
    createdAt: new Date('2026-06-02T10:00:00Z'),
  }
];

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB for seeding...');
    await Lead.deleteMany({});
    console.log('Cleared existing leads.');
    await Lead.insertMany(seedLeads);
    console.log('Successfully seeded database with mock leads!');
    process.exit(0);
  })
  .catch(err => {
    console.error('Seeding error:', err);
    process.exit(1);
  });
