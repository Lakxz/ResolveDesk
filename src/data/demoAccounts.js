export const demoAccounts = {
  admin: {
    name: 'Alex Morgan',
    email: 'alex.morgan@acme.io',
    role: 'admin',
    roleLabel: 'Administrator',
    title: 'IT Administrator',
    department: 'Information Technology',
    demoIdentity: 'admin',
  },
  agent: {
    name: 'Olivia Rhye',
    email: 'olivia.rhye@acme.io',
    role: 'agent',
    roleLabel: 'Support Agent',
    title: 'Senior IT Agent',
    department: 'IT Support',
    demoIdentity: 'agent',
  },
  user: {
    name: 'Cody Fisher',
    email: 'cody.fisher@acme.io',
    role: 'user',
    roleLabel: 'User / Employee',
    title: 'Product Designer',
    department: 'Design',
    demoIdentity: 'user',
  },
}

export const dashboardPathByRole = {
  admin: '/admin/dashboard',
  agent: '/agent/dashboard',
  user: '/user/dashboard',
}
