// Assignment 3: put the Admin account into MongoDB ("hardcode the Admin role
// credentials in your MongoDB database"). Other people sign up from the website
// and always receive the 'user' role.
//
//   npm run seed:admin            -> create/update the admin account only
//   npm run seed                  -> admin account + starter Education/Project records
//                                    (only inserted when those collections are empty)
//
// The admin email/password come from ADMIN_EMAIL / ADMIN_PASSWORD in the root .env,
// so the real password is never committed to GitHub.
import mongoose from 'mongoose';
import config from '../config/config.js';
import User from '../server/models/user.model.js';
import Qualification from '../server/models/qualification.model.js';
import Project from '../server/models/project.model.js';
import { profile, education, projects } from '../client/src/data/portfolio.js';

const adminName = process.env.ADMIN_NAME || 'Portfolio Admin';
const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || '';
const withContent = process.argv.includes('--with-content');

if (!adminEmail || adminPassword.length < 6) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (6+ characters) in the root .env first.');
  process.exit(1);
}

// Completion dates for the starter records (taken from the dates shown on the old static pages).
const educationDates = {
  centennial: '2028-12-01',
  multicampus: '2021-10-31',
  hanyang: '2021-02-28',
};
const projectDates = { zipbob: '2021-10-31' };

const [firstname, ...rest] = profile.name.split(' ');
const owner = { firstname, lastname: rest.join(' '), email: profile.email };

try {
  await mongoose.connect(config.mongoUri, { dbName: 'Portfolio', serverSelectionTimeoutMS: 10000 });

  let admin = await User.findOne({ email: adminEmail }).select('+hashed_password +salt');
  if (!admin) admin = new User({ name: adminName, email: adminEmail });
  admin.name = adminName;
  admin.password = adminPassword;
  admin.role = 'admin';
  admin.updated = new Date();
  await admin.save();
  console.log(`Admin account ready: ${adminEmail} (role: admin)`);

  if (withContent) {
    if (await Qualification.countDocuments() === 0) {
      const rows = education.map((item) => ({
        ...owner,
        title: item.qualification,
        completion: educationDates[item.id],
        description: `${item.school} · ${item.dates}. ${item.description}`,
      }));
      rows.push({
        ...owner,
        title: 'Dental Hygienist Licence',
        description: `Professional qualification obtained in South Korea in ${profile.dentalLicenceYear}.`,
      });
      await Qualification.insertMany(rows);
      console.log(`Inserted ${rows.length} education records.`);
    } else {
      console.log('Education collection already has records - skipped.');
    }

    if (await Project.countDocuments() === 0) {
      const rows = projects.map((item) => ({
        ...owner,
        title: item.title,
        completion: projectDates[item.id],
        description: `${item.category}. ${item.description} My role: ${item.role}`,
      }));
      await Project.insertMany(rows);
      console.log(`Inserted ${rows.length} project records.`);
    } else {
      console.log('Project collection already has records - skipped.');
    }
  }
} catch (err) {
  console.error('Seeding failed (' + (err.name || 'Error') + '): ' + (err.message || ''));
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
