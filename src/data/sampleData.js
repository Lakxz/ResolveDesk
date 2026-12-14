export const tickets = [
  { id: 'RD-2048', title: 'Unable to access shared drive', description: 'The Finance shared drive is showing an access denied message since this morning. I need access to the quarterly reports folder.', category: 'Access & permissions', priority: 'High', status: 'In Progress', createdAt: '2025-02-24T09:18:00', assignee: 'Olivia Rhye', requester: 'Cody Fisher', initials: 'CF', color: 'bg-sky-100 text-sky-700', comments: 4 },
  { id: 'RD-2047', title: 'Email sync issue on mobile', description: 'Outlook on my iPhone has stopped syncing new messages. Desktop is working normally.', category: 'Email & calendar', priority: 'Medium', status: 'Open', createdAt: '2025-02-24T08:42:00', assignee: 'Jacob Jones', requester: 'Esther Howard', initials: 'EH', color: 'bg-rose-100 text-rose-700', comments: 2 },
  { id: 'RD-2046', title: 'New monitor setup request', description: 'Please help me connect and configure the new dual monitor setup at desk 4B.', category: 'Hardware', priority: 'Low', status: 'Resolved', createdAt: '2025-02-23T16:07:00', assignee: 'Jenny Wilson', requester: 'Jenny Wilson', initials: 'JW', color: 'bg-violet-100 text-violet-700', comments: 6 },
  { id: 'RD-2045', title: 'VPN connection keeps dropping', description: 'My VPN disconnects every few minutes when working remotely. Restarting did not help.', category: 'Network & VPN', priority: 'Urgent', status: 'Open', createdAt: '2025-02-23T14:26:00', assignee: 'Darlene Robertson', requester: 'Darlene Robertson', initials: 'DR', color: 'bg-amber-100 text-amber-700', comments: 1 },
  { id: 'RD-2044', title: 'Install design software update', description: 'Requesting the latest Figma desktop update on my workstation.', category: 'Software', priority: 'Medium', status: 'In Progress', createdAt: '2025-02-23T11:53:00', assignee: 'Olivia Rhye', requester: 'Courtney Henry', initials: 'CH', color: 'bg-emerald-100 text-emerald-700', comments: 3 },
  { id: 'RD-2043', title: 'Password reset for CRM', description: 'I am locked out of the CRM portal after several failed login attempts.', category: 'Access & permissions', priority: 'High', status: 'Resolved', createdAt: '2025-02-22T15:11:00', assignee: 'Jacob Jones', requester: 'Wade Warren', initials: 'WW', color: 'bg-orange-100 text-orange-700', comments: 5 },
  { id: 'RD-2042', title: 'Laptop battery draining quickly', description: 'Battery life has dropped to around an hour even with light use.', category: 'Hardware', priority: 'Medium', status: 'Open', createdAt: '2025-02-22T10:36:00', assignee: 'Jenny Wilson', requester: 'Kristin Watson', initials: 'KW', color: 'bg-pink-100 text-pink-700', comments: 0 },
  { id: 'RD-2041', title: 'Projector not detected in meeting room', description: 'The HDMI projector in conference room 3 is not being detected by laptops.', category: 'Hardware', priority: 'Low', status: 'Resolved', createdAt: '2025-02-21T13:02:00', assignee: 'Darlene Robertson', requester: 'Robert Fox', initials: 'RF', color: 'bg-indigo-100 text-indigo-700', comments: 2 },
  { id: 'RD-2040', title: 'Request access to analytics workspace', description: 'Please add me to the product analytics workspace as a viewer.', category: 'Access & permissions', priority: 'Low', status: 'In Progress', createdAt: '2025-02-21T09:20:00', assignee: 'Olivia Rhye', requester: 'Arlene McCoy', initials: 'AM', color: 'bg-cyan-100 text-cyan-700', comments: 1 },
  { id: 'RD-2039', title: 'VPN access for remote onboarding', description: 'I need secure VPN access configured before my first remote workday. The client is installed but I cannot complete sign-in.', category: 'Network', priority: 'Critical', status: 'Open', createdAt: '2026-12-12T10:14:00', assignee: 'Olivia Rhye', requester: 'Cody Fisher', initials: 'CF', color: 'bg-sky-100 text-sky-700', comments: 0 },
  { id: 'RD-2038', title: 'Access to product design workspace', description: 'Please restore my viewer access to the product design workspace so I can review the latest files.', category: 'Account Access', priority: 'Medium', status: 'Resolved', createdAt: '2026-12-10T09:05:00', resolvedAt: '2026-12-11T14:10:00', assignee: 'Olivia Rhye', requester: 'Cody Fisher', initials: 'CF', color: 'bg-sky-100 text-sky-700', comments: 1 },
  { id: 'RD-2037', title: 'Shared mailbox access', description: 'I need access to the customer success shared mailbox for weekly coverage.', category: 'Account Access', priority: 'High', status: 'Open', createdAt: '2026-12-12T08:25:00', assignee: 'Olivia Rhye', requester: 'Esther Howard', initials: 'EH', color: 'bg-rose-100 text-rose-700', comments: 0 },
]

export const ticketConversations = {
  'RD-2048': [
    { author: 'Olivia Rhye', role: 'agent', body: 'I’m checking the Finance group permissions and will update you shortly.', createdAt: '2025-02-24T09:42:00' },
  ],
  'RD-2038': [
    { author: 'Olivia Rhye', role: 'agent', body: 'Your workspace access has been restored. Please refresh the workspace and let me know if you still have trouble.', createdAt: '2026-12-11T14:10:00' },
  ],
}

export const agents = [
  { name: 'Olivia Rhye', email: 'olivia.rhye@acme.io', role: 'Senior IT Agent', accessRole: 'agent', active: true, tickets: 28, initials: 'OR', color: 'bg-indigo-100 text-indigo-700' },
  { name: 'Jacob Jones', email: 'jacob.jones@acme.io', role: 'IT Support Agent', accessRole: 'agent', active: true, tickets: 21, initials: 'JJ', color: 'bg-amber-100 text-amber-700' },
  { name: 'Jenny Wilson', email: 'jenny.wilson@acme.io', role: 'IT Support Agent', accessRole: 'agent', active: true, tickets: 18, initials: 'JW', color: 'bg-rose-100 text-rose-700' },
  { name: 'Darlene Robertson', email: 'darlene.robertson@acme.io', role: 'IT Support Agent', accessRole: 'agent', active: false, tickets: 12, initials: 'DR', color: 'bg-emerald-100 text-emerald-700' },
]

export const users = [
  { name: 'Cody Fisher', email: 'cody.fisher@acme.io', role: 'Product Designer', accessRole: 'user', department: 'Design', active: true, tickets: 8, initials: 'CF', color: 'bg-sky-100 text-sky-700' },
  { name: 'Esther Howard', email: 'esther.howard@acme.io', role: 'Marketing Manager', accessRole: 'user', department: 'Marketing', active: true, tickets: 5, initials: 'EH', color: 'bg-rose-100 text-rose-700' },
  { name: 'Courtney Henry', email: 'courtney.henry@acme.io', role: 'Product Manager', accessRole: 'user', department: 'Product', active: true, tickets: 11, initials: 'CH', color: 'bg-emerald-100 text-emerald-700' },
  { name: 'Wade Warren', email: 'wade.warren@acme.io', role: 'Sales Associate', accessRole: 'user', department: 'Sales', active: false, tickets: 3, initials: 'WW', color: 'bg-orange-100 text-orange-700' },
  { name: 'Kristin Watson', email: 'kristin.watson@acme.io', role: 'People Partner', accessRole: 'user', department: 'People', active: true, tickets: 6, initials: 'KW', color: 'bg-pink-100 text-pink-700' },
]

export const activities = [
  { name: 'Olivia Rhye', action: 'resolved ticket', subject: 'Password reset for CRM', time: '12 minutes ago', initials: 'OR', color: 'bg-indigo-100 text-indigo-700' },
  { name: 'Cody Fisher', action: 'created a new ticket', subject: 'Unable to access shared drive', time: '34 minutes ago', initials: 'CF', color: 'bg-sky-100 text-sky-700' },
  { name: 'Jacob Jones', action: 'replied to', subject: 'Email sync issue on mobile', time: '1 hour ago', initials: 'JJ', color: 'bg-amber-100 text-amber-700' },
  { name: 'Jenny Wilson', action: 'was assigned to', subject: 'New monitor setup request', time: '2 hours ago', initials: 'JW', color: 'bg-rose-100 text-rose-700' },
]

export const statusChartData = [
  { name: 'Open', value: 34, color: '#4F6BED' },
  { name: 'In Progress', value: 28, color: '#F4A340' },
  { name: 'Resolved', value: 38, color: '#37B897' },
]

export const priorityChartData = [
  { name: 'Urgent', tickets: 8, fill: '#F16B6B' },
  { name: 'High', tickets: 18, fill: '#F4A340' },
  { name: 'Medium', tickets: 26, fill: '#4F6BED' },
  { name: 'Low', tickets: 16, fill: '#37B897' },
]

export const monthlyChartData = [
  { month: 'Sep', created: 32, resolved: 25 },
  { month: 'Oct', created: 41, resolved: 34 },
  { month: 'Nov', created: 35, resolved: 39 },
  { month: 'Dec', created: 48, resolved: 42 },
  { month: 'Jan', created: 44, resolved: 47 },
  { month: 'Feb', created: 56, resolved: 51 },
]
